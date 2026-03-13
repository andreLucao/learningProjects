const { PrismaClient } = require('@prisma/client');
const { Prisma } = require('@prisma/client/extension');


const prisma = new PrismaClient();

module.exports = prisma;