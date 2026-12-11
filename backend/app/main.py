from typing import List, Optional
from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from .config import settings
from .database import Base, engine, get_db, SessionLocal
from .models import User, DriverProfile, Car, Booking
from .schemas import (
    UserRegister, UserLogin, UserOut, TokenResponse,
    CarCreate, CarUpdate, CarOut,
    BookingCreate, BookingStatusUpdate, BookingOut,
    DriverStatusUpdate
)
from .auth import hash_password, verify_password, create_access_token, get_current_user
from .seed import seed_initial_data

# Create tables and seed demo accounts
Base.metadata.create_all(bind=engine)
with SessionLocal() as db:
    seed_initial_data(db)

app = FastAPI(title="TripLink Phase 1 API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[settings.FRONTEND_URL, "http://localhost:5173", "http://127.0.0.1:5173", "*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
def health_check():
    return {"status": "ok", "app": "TripLink Phase 1 MVP"}


# ================= AUTH ROUTES =================
@app.post("/api/auth/register", response_model=TokenResponse)
def register(payload: UserRegister, db: Session = Depends(get_db)):
    if payload.role not in ["traveller", "owner", "driver"]:
        raise HTTPException(status_code=400, detail="Invalid role selected.")

    existing = db.query(User).filter(User.email == payload.email).first()
    if existing:
        raise HTTPException(status_code=400, detail="Email is already registered.")

    new_user = User(
        full_name=payload.full_name,
        email=payload.email,
        phone=payload.phone,
        hashed_password=hash_password(payload.password),
        role=payload.role,
    )
    db.add(new_user)
    db.commit()
    db.refresh(new_user)

    # Create role-specific records if provided
    if payload.role == "driver":
        profile = DriverProfile(
            user_id=new_user.id,
            license_number=payload.license_number or "PENDING-VERIFICATION",
            experience_years=payload.experience_years or 1,
            city=payload.city or "Lucknow",
            bio=payload.bio or "Ready for local and outstation driving assignments.",
            status="Available",
        )
        db.add(profile)
        db.commit()

    if payload.role == "owner" and payload.vehicle_model:
        cap = payload.total_capacity or 4
        initial_car = Car(
            owner_id=new_user.id,
            title=f"{payload.route_from or 'City'} to {payload.route_to or 'Tour'} ({payload.vehicle_model})",
            vehicle_model=payload.vehicle_model,
            vehicle_type=payload.vehicle_type or "SUV",
            plate_number=payload.plate_number or "UP32-NEW-0001",
            route_from=payload.route_from or "Lucknow",
            route_to=payload.route_to or "Varanasi",
            trip_date=payload.trip_date or "2026-12-25",
            description="Listed during Car Owner registration.",
            total_capacity=cap,
            available_seats=cap,
        )
        db.add(initial_car)
        db.commit()

    db.refresh(new_user)
    token = create_access_token({"sub": str(new_user.id), "role": new_user.role})
    return {"access_token": token, "user": new_user}


@app.post("/api/auth/login", response_model=TokenResponse)
def login(payload: UserLogin, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == payload.email).first()
    if not user or not verify_password(payload.password, user.hashed_password):
        raise HTTPException(status_code=401, detail="Invalid email or password.")

    token = create_access_token({"sub": str(user.id), "role": user.role})
    return {"access_token": token, "user": user}


@app.get("/api/auth/me", response_model=UserOut)
def get_me(current_user: User = Depends(get_current_user)):
    return current_user


# ================= CAR LISTINGS ROUTES =================
@app.get("/api/cars", response_model=List[CarOut])
def list_cars(
    search: Optional[str] = None,
    vehicle_type: Optional[str] = None,
    min_seats: Optional[int] = None,
    db: Session = Depends(get_db),
):
    query = db.query(Car).filter(Car.is_active == True)
    if search:
        term = f"%{search.strip()}%"
        query = query.filter(
            (Car.title.ilike(term))
            | (Car.route_from.ilike(term))
            | (Car.route_to.ilike(term))
            | (Car.vehicle_model.ilike(term))
        )
    if vehicle_type and vehicle_type != "All":
        query = query.filter(Car.vehicle_type == vehicle_type)
    if min_seats:
        query = query.filter(Car.available_seats >= min_seats)

    return query.order_by(Car.created_at.desc()).all()


@app.get("/api/cars/{car_id}", response_model=CarOut)
def get_car(car_id: int, db: Session = Depends(get_db)):
    car = db.query(Car).filter(Car.id == car_id).first()
    if not car:
        raise HTTPException(status_code=404, detail="Car listing not found.")
    return car


@app.post("/api/cars", response_model=CarOut)
def create_car(payload: CarCreate, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    if current_user.role != "owner":
        raise HTTPException(status_code=403, detail="Only Car Owners can create vehicle listings.")

    car = Car(
        owner_id=current_user.id,
        driver_id=payload.driver_id,
        title=payload.title,
        vehicle_model=payload.vehicle_model,
        vehicle_type=payload.vehicle_type,
        plate_number=payload.plate_number,
        route_from=payload.route_from,
        route_to=payload.route_to,
        trip_date=payload.trip_date,
        description=payload.description or "",
        price_per_seat_estimate=payload.price_per_seat_estimate,
        total_capacity=payload.total_capacity,
        available_seats=payload.total_capacity,
    )
    db.add(car)

    if payload.driver_id:
        dp = db.query(DriverProfile).filter(DriverProfile.user_id == payload.driver_id).first()
        if dp:
            dp.status = "Assigned"

    db.commit()
    db.refresh(car)
    return car


@app.patch("/api/cars/{car_id}", response_model=CarOut)
def update_car(car_id: int, payload: CarUpdate, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    car = db.query(Car).filter(Car.id == car_id).first()
    if not car:
        raise HTTPException(status_code=404, detail="Car not found.")
    if current_user.role != "owner" or car.owner_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not authorized to update this listing.")

    update_data = payload.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(car, key, value)

    if car.available_seats > car.total_capacity:
        car.available_seats = car.total_capacity

    db.commit()
    db.refresh(car)
    return car


# ================= DRIVER PROFILES & OPPORTUNITIES =================
@app.get("/api/drivers", response_model=List[UserOut])
def list_drivers(db: Session = Depends(get_db)):
    return db.query(User).filter(User.role == "driver").all()


@app.patch("/api/drivers/me", response_model=UserOut)
def update_driver_profile(
    payload: DriverStatusUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    if current_user.role != "driver":
        raise HTTPException(status_code=403, detail="Only Drivers can update driver status.")

    dp = db.query(DriverProfile).filter(DriverProfile.user_id == current_user.id).first()
    if not dp:
        dp = DriverProfile(user_id=current_user.id, license_number="PENDING", status=payload.status)
        db.add(dp)
    else:
        dp.status = payload.status
        if payload.city is not None:
            dp.city = payload.city
        if payload.bio is not None:
            dp.bio = payload.bio

    db.commit()
    db.refresh(current_user)
    return current_user


@app.post("/api/cars/{car_id}/claim-driver", response_model=CarOut)
def driver_claim_trip(car_id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    if current_user.role != "driver":
        raise HTTPException(status_code=403, detail="Only Drivers can accept driving opportunities.")

    car = db.query(Car).filter(Car.id == car_id).first()
    if not car:
        raise HTTPException(status_code=404, detail="Trip not found.")
    if car.driver_id is not None and car.driver_id != current_user.id:
        raise HTTPException(status_code=400, detail="Another driver is already assigned to this vehicle.")

    car.driver_id = current_user.id
    dp = db.query(DriverProfile).filter(DriverProfile.user_id == current_user.id).first()
    if dp:
        dp.status = "Assigned"

    db.commit()
    db.refresh(car)
    return car


# ================= BOOKING ROUTES =================
@app.post("/api/bookings", response_model=BookingOut)
def create_booking(payload: BookingCreate, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    if current_user.role != "traveller":
        raise HTTPException(status_code=403, detail="Only Travellers can submit booking requests.")

    car = db.query(Car).filter(Car.id == payload.car_id).first()
    if not car:
        raise HTTPException(status_code=404, detail="Selected car not found.")

    if payload.seats_requested > car.available_seats:
        raise HTTPException(
            status_code=400,
            detail=f"Only {car.available_seats} seat(s) remaining on this vehicle.",
        )

    booking = Booking(
        car_id=car.id,
        traveller_id=current_user.id,
        seats_requested=payload.seats_requested,
        pickup_point=payload.pickup_point or "Main City Junction",
        notes=payload.notes or "",
        status="Pending",
    )
    db.add(booking)
    db.commit()
    db.refresh(booking)
    return booking


@app.get("/api/bookings", response_model=List[BookingOut])
def get_my_bookings(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    if current_user.role == "traveller":
        return (
            db.query(Booking)
            .filter(Booking.traveller_id == current_user.id)
            .order_by(Booking.created_at.desc())
            .all()
        )
    elif current_user.role == "owner":
        return (
            db.query(Booking)
            .join(Car)
            .filter(Car.owner_id == current_user.id)
            .order_by(Booking.created_at.desc())
            .all()
        )
    elif current_user.role == "driver":
        return (
            db.query(Booking)
            .join(Car)
            .filter(Car.driver_id == current_user.id)
            .order_by(Booking.created_at.desc())
            .all()
        )
    return []


@app.patch("/api/bookings/{booking_id}/status", response_model=BookingOut)
def update_booking_status(
    booking_id: int,
    payload: BookingStatusUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    booking = db.query(Booking).filter(Booking.id == booking_id).first()
    if not booking:
        raise HTTPException(status_code=404, detail="Booking not found.")

    car = db.query(Car).filter(Car.id == booking.car_id).first()
    new_status = payload.status
    old_status = booking.status

    if new_status not in ["Accepted", "Rejected", "Completed", "Cancelled"]:
        raise HTTPException(status_code=400, detail="Invalid booking status.")

    # Authorization checks
    is_owner = current_user.role == "owner" and car.owner_id == current_user.id
    is_traveller = current_user.role == "traveller" and booking.traveller_id == current_user.id
    is_driver = current_user.role == "driver" and car.driver_id == current_user.id

    if new_status in ["Accepted", "Rejected"] and not is_owner:
        raise HTTPException(status_code=403, detail="Only the Car Owner can Accept or Reject bookings.")
    if new_status == "Cancelled" and not (is_traveller or is_owner):
        raise HTTPException(status_code=403, detail="Not authorized to cancel this booking.")
    if new_status == "Completed" and not (is_owner or is_driver):
        raise HTTPException(status_code=403, detail="Only the Car Owner or Assigned Driver can mark trips Completed.")

    # Seat capacity adjustment logic
    if old_status != "Accepted" and new_status == "Accepted":
        if car.available_seats < booking.seats_requested:
            raise HTTPException(
                status_code=400,
                detail=f"Cannot accept: only {car.available_seats} seats available.",
            )
        car.available_seats -= booking.seats_requested

    elif old_status == "Accepted" and new_status in ["Rejected", "Cancelled"]:
        car.available_seats = min(car.total_capacity, car.available_seats + booking.seats_requested)

    booking.status = new_status
    db.commit()
    db.refresh(booking)
    return booking