import React from "react";

const ReservationTrainTable = ({ trains }) => {
  // Remove duplicates based on train number
  const uniqueTrains = trains.filter((train, index, self) =>
    index === self.findIndex((t) => t.number === train.number)
  );

  return (
    <div className="w-full ">
      <table className="w-full text-lg text-center">
        <thead>
          <tr className="text-blue-800 ">
            <th>Number</th>
            <th>Name</th>
            <th>Source</th>
            <th>Destination</th>
            <th>Arrival</th>
            <th>Departure</th>
            <th>Fare (per seat)</th>
            <th>Available Seats</th>
          </tr>
        </thead>
        <tbody>
          {uniqueTrains.map((train, index) => (
            <tr key={`${train.number}-${index}-${train.source || train.origin}`}>
              <td>{train.number}</td>
              <td>{train.name}</td>
              <td>{train.source || train.origin}</td>
              <td>{train.destination}</td>
              <td>{train.arrival}</td>
              <td>{train.departure}</td>
              <td>₹{train.fare || 'N/A'}</td>
              <td>{train.available_seats || 'N/A'}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default ReservationTrainTable;
