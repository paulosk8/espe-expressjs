const timeBlockRepository = require("../repositories/timeBlockRepository");
const appointmentRepository = require("../repositories/appointmentRepository");

const createTimeBlocksService = async (startTime, endTime) => {
  const newTimeBlock = await timeBlockRepository.create({
    startTime: new Date(startTime),
    endTime: new Date(endTime),
  });
  return newTimeBlock;
};

const listReservationsService = async () => {
  const reservations = await appointmentRepository.findAllWithDetails();
  return reservations;
};

module.exports = { createTimeBlocksService, listReservationsService };
