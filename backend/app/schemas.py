from datetime import datetime
from typing import Optional, List
from pydantic import BaseModel, EmailStr, Field


# --- Auth & User Schemas ---
class UserRegister(BaseModel):
    full_name: str = Field(..., min_length=2)
    email: EmailStr
    phone: str = Field(..., min_length=7)
    password: str = Field(..., min_length=6)
    role: str  # 'traveller', 'owner', 'driver'

    # Optional Driver fields during registration
    license_number: Optional[str] = None
    experience_years: Optional[int] = 1
    city: Optional[str] = "Lucknow"
    bio: Optional[str] = None

    # Optional Car Owner initial car fields during registration
    vehicle_model: Optional[str] = None
    vehicle_type: Optional[str] = "SUV"
    plate_number: Optional[str] = None
    total_capacity: Optional[int] = 4
    route_from: Optional[str] = None
    route_to: Optional[str] = None
    trip_date: Optional[str] = None


class UserLogin(BaseModel):
    email: EmailStr
    password: str


class DriverProfileOut(BaseModel):
    id: int
    user_id: int
    license_number: str
    experience_years: int
    city: str
    bio: str
    status: str

    class Config:
        from_attributes = True


class UserOut(BaseModel):
    id: int
    full_name: str
    email: str
    phone: str
    role: str
    driver_profile: Optional[DriverProfileOut] = None

    class Config:
        from_attributes = True


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserOut


# --- Car Schemas ---
class CarCreate(BaseModel):
    title: str
    vehicle_model: str
    vehicle_type: str
    plate_number: str
    route_from: str
    route_to: str
    trip_date: str
    description: Optional[str] = ""
    price_per_seat_estimate: float = 500.0
    total_capacity: int = Field(..., ge=1, le=30)
    driver_id: Optional[int] = None


class CarUpdate(BaseModel):
    title: Optional[str] = None
    route_from: Optional[str] = None
    route_to: Optional[str] = None
    trip_date: Optional[str] = None
    total_capacity: Optional[int] = None
    available_seats: Optional[int] = None
    driver_id: Optional[int] = None
    is_active: Optional[bool] = None


class CarOut(BaseModel):
    id: int
    owner_id: int
    driver_id: Optional[int]
    title: str
    vehicle_model: str
    vehicle_type: str
    plate_number: str
    route_from: str
    route_to: str
    trip_date: str
    description: str
    price_per_seat_estimate: float
    total_capacity: int
    available_seats: int
    is_active: bool
    owner: UserOut
    driver: Optional[UserOut] = None

    class Config:
        from_attributes = True


# --- Booking Schemas ---
class BookingCreate(BaseModel):
    car_id: int
    seats_requested: int = Field(..., ge=1)
    pickup_point: Optional[str] = "Main City Junction"
    notes: Optional[str] = ""


class BookingStatusUpdate(BaseModel):
    status: str  # Accepted, Rejected, Completed, Cancelled


class BookingOut(BaseModel):
    id: int
    car_id: int
    traveller_id: int
    seats_requested: int
    pickup_point: str
    notes: str
    status: str
    created_at: datetime
    car: CarOut
    traveller: UserOut

    class Config:
        from_attributes = True


# --- Driver Update Schema ---
class DriverStatusUpdate(BaseModel):
    status: str
    city: Optional[str] = None
    bio: Optional[str] = None