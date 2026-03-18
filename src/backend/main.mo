import Map "mo:core/Map";
import List "mo:core/List";
import Runtime "mo:core/Runtime";
import Order "mo:core/Order";
import Text "mo:core/Text";
import Array "mo:core/Array";

actor {
  // Data 0: Reservation

  type Reservation = {
    id : Nat;
    guestName : Text;
    phone : Text;
    date : Text;
    time : Text;
    numberOfGuests : Nat;
    specialRequests : Text;
  };

  module Reservation {
    public func compare(a : Reservation, b : Reservation) : Order.Order {
      Text.compare(a.date, b.date);
    };
  };

  var reservationIdCounter = 0;
  let reservations = Map.empty<Nat, Reservation>();

  // Component: Reservation System

  public shared ({ caller }) func makeReservation(
    guestName : Text,
    phone : Text,
    date : Text,
    time : Text,
    numberOfGuests : Nat,
    specialRequests : Text,
  ) : async Nat {
    let newReservation : Reservation = {
      id = reservationIdCounter;
      guestName;
      phone;
      date;
      time;
      numberOfGuests;
      specialRequests;
    };
    reservations.add(reservationIdCounter, newReservation);
    reservationIdCounter += 1;
    newReservation.id;
  };

  public query ({ caller }) func getAllReservations() : async [Reservation] {
    reservations.values().toArray().sort();
  };

  public query ({ caller }) func getReservationsByDate(date : Text) : async [Reservation] {
    let filteredList = List.empty<Reservation>();
    for (reservation in reservations.values()) {
      if (reservation.date == date) {
        filteredList.add(reservation);
      };
    };
    filteredList.toArray();
  };

  public shared ({ caller }) func getReservationById(id : Nat) : async Reservation {
    switch (reservations.get(id)) {
      case (null) {
        Runtime.trap("Reservation does not exist");
      };
      case (?reservation) { reservation };
    };
  };
};
