const { PrismaClient } = require("@prisma/client");
const { PrismaPg } = require("@prisma/adapter-pg");
const Specialty = require("../models/specialty");

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

exports.getUserAppointments = async (userId) => {
  try {
    const appointmets = await prisma.appointment.findMany({
      where: {
        userId: parseInt(userId, 10),
      },
      include: {
        timeBlock: true,
      },
    });

    // Traer los detalles de las especialidades asociadas a las citas
    const ids = [
      ...new Set(
        appointmets
          .map((appointment) => appointment.specialtyId)
          .filter(Boolean),
      ),
    ];
    const specialties = await Specialty.find({ _id: { $in: ids } }).select(
      "name code durationMinutes",
    );

    const byId = new Map(
      specialties.map((specialty) => [specialty._id.toString(), specialty]),
    );

    return appointmets.map((appointment) => ({
      ...appointment,
      specialty: byId.get(appointment.specialtyId) || null,
    }));
  } catch (error) {
    throw new Error("Error al obtener el historial de citas");
  }
};
