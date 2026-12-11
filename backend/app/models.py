from datetime import datetime
from sqlalchemy import Column, Integer, String, Float, Boolean, DateTime, ForeignKey, Text
from sqlalchemy.orm import relationship
from .database import Base


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    full_name = Column(String(120), nullable=False)
    email = Column(String(150), unique=True, index=True, nullable=False)
    phone = Column(String(30), nullable=False)
    hashed_password = Column(String(255), nullable=False)
    role = Column(String(20), nullable=False)  # 'traveller', 'owner', 'driver'
    created_at = Column(DateTime, default=datetime.utcnow)

    # Relationships
    driver_profile = relationship("DriverProfile", back_populates="user", uselist=False, cascade="all, delete-orphan")
    owned_cars = relationship("Car", back_populates="owner", foreign_keys="Car.owner_id")
    bookings = relationship("Booking", back_populates="traveller")


class DriverProfile(Base):
    __tablename__ = "driver_profiles"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), unique=True, nullable=False)
    license_number = Column(String(60), nullable=False)
    experience_years = Column(Integer, default=1)
    city = Column(String(100), default="Lucknow")
    bio = Column(Text, default="Verified TripLink driver ready for city and outstation tours.")
    status = Column(String(30), default="Available")  # Available, Assigned, On Trip, Off Duty

    user = relationship("User", back_populates="driver_profile")


class Car(Base):
    __tablename__ = "cars"

    id = Column(Integer, primary_key=True, index=True)
    owner_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    driver_id = Column(Integer, ForeignKey("users.id"), nullable=True)

    title = Column(String(150), nullable=False)
    vehicle_model = Column(String(100), nullable=False)
    vehicle_type = Column(String(50), nullable=False)  # Sedan, SUV, Tempo Traveller, Hatchback
    plate_number = Column(String(40), nullable=False)
    route_from = Column(String(100), nullable=False)
    route_to = Column(String(100), nullable=False)
    trip_date = Column(String(40), nullable=False)
    description = Column(Text, default="")
    price_per_seat_estimate = Column(Float, default=500.0)

    total_capacity = Column(Integer, nullable=False)
    available_seats = Column(Integer, nullable=False)
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    owner = relationship("User", back_populates="owned_cars", foreign_keys=[owner_id])
    driver = relationship("User", foreign_keys=[driver_id])
    bookings = relationship("Booking", back_populates="car", cascade="all, delete-orphan")


class Booking(Base):
    __tablename__ = "bookings"

    id = Column(Integer, primary_key=True, index=True)
    car_id = Column(Integer, ForeignKey("cars.id"), nullable=False)
    traveller_id = Column(Integer, ForeignKey("users.id"), nullable=False)

    seats_requested = Column(Integer, nullable=False)
    pickup_point = Column(String(150), default="Main City Junction")
    notes = Column(Text, default="")
    status = Column(String(30), default="Pending")  # Pending, Accepted, Rejected, Completed, Cancelled
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    car = relationship("Car", back_populates="bookings")
    traveller = relationship("User", back_populates="bookings")