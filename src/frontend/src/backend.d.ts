import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface Reservation {
    id: bigint;
    date: string;
    specialRequests: string;
    time: string;
    guestName: string;
    phone: string;
    numberOfGuests: bigint;
}
export interface backendInterface {
    getAllReservations(): Promise<Array<Reservation>>;
    getReservationById(id: bigint): Promise<Reservation>;
    getReservationsByDate(date: string): Promise<Array<Reservation>>;
    makeReservation(guestName: string, phone: string, date: string, time: string, numberOfGuests: bigint, specialRequests: string): Promise<bigint>;
}
