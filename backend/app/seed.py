from sqlalchemy.orm import Session
from .models import User, DriverProfile, Car, Booking
from .auth import hash_password


def seed_initial_data(db: Session):
    if db.query(User).count() > 0:
        return

    # 1. Create Demo Users
    owner1 = User(
        full_name="Rajesh Verma",
        email="owner@triplink.com",
        phone="+91-9876543210",
        hashed_password=hash_password("password123"),
        role="owner",
    )
    driver1 = User(
        full_name="Amitabh Singh",
        email="driver@triplink.com",
        phone="+91-9811122233",
        hashed_password=hash_password("password123"),
        role="driver",
    )
    driver2 = User(
        full_name="Suresh Yadav",
        email="suresh.driver@triplink.com",
        phone="+91-9822233344",
        hashed_password=hash_password("password123"),
        role="driver",
    )
    traveller1 = User(
        full_name="Ananya Sharma",
        email="traveller@triplink.com",
        phone="+91-9833344455",
        hashed_password=hash_password("password123"),
        role="traveller",
    )

    db.add_all([owner1, driver1, driver2, traveller1])
    db.commit()
    db.refresh(owner1)
    db.refresh(driver1)
    db.refresh(driver2)
    db.refresh(traveller1)

    # 2. Driver Profiles
    dp1 = DriverProfile(
        user_id=driver1.id,
        license_number="UP32-20180045912",
        experience_years=7,
        city="Lucknow",
        bio="Experienced hill and highway tour specialist. Fluent in Hindi and English.",
        status="Assigned",
    )
    dp2 = DriverProfile(
        user_id=driver2.id,
        license_number="UP78-20200019283",
        experience_years=4,
        city="Varanasi",
        bio="Safe, punctual intercity and spiritual circuit driver.",
        status="Available",
    )
    db.add_all([dp1, dp2])
    db.commit()

    # 3. Sample Car Listings
    car1 = Car(
        owner_id=owner1.id,
        driver_id=driver1.id,
        title="Lucknow to Ayodhya Spiritual Day Tour",
        vehicle_model="Toyota Innova Crysta",
        vehicle_type="SUV",
        plate_number="UP32-KT-4590",
        route_from="Lucknow",
        route_to="Ayodhya",
        trip_date="2026-12-20",
        description="AC 7-seater SUV with pushback seats, luggage carrier, and experienced highway driver.",
        price_per_seat_estimate=650.0,
        total_capacity=6,
        available_seats=4,
    )
    car2 = Car(
        owner_id=owner1.id,
        driver_id=None,
        title="Varanasi to Prayagraj Weekend Express",
        vehicle_model="Force Tempo Traveller 12-Seater",
        vehicle_type="Tempo Traveller",
        plate_number="UP65-BT-8812",
        route_from="Varanasi",
        route_to="Prayagraj",
        trip_date="2026-12-22",
        description="Ideal for group travel and family tours. Seeking an assigned driver or direct bookings.",
        price_per_seat_estimate=450.0,
        total_capacity=12,
        available_seats=12,
    )
    db.add_all([car1, car2])
    db.commit()
    db.refresh(car1)

    # 4. Sample Booking
    booking1 = Booking(
        car_id=car1.id,
        traveller_id=traveller1.id,
        seats_requested=2,
        pickup_point="Charbagh Metro Gate 2",
        notes="Travelling with 1 small cabin bag.",
        status="Accepted",
    )
    db.add(booking1)
    db.commit()