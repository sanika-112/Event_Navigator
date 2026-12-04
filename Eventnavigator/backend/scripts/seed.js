const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env') });
const { connectDB, disconnectDB } = require('../config/db');

// Models
const User = require('../models/User');
const Institution = require('../models/Institution');
const Category = require('../models/Category');
const Event = require('../models/Event');
const Registration = require('../models/Registration');
const Notification = require('../models/Notification');
const EventResult = require('../models/EventResult');
const Certificate = require('../models/Certificate');

const seedData = async () => {
  try {
    console.log('[Seed] Connecting to database...');
    await connectDB();

    console.log('[Seed] Clearing all existing collections...');
    await Promise.all([
      User.deleteMany({}),
      Institution.deleteMany({}),
      Category.deleteMany({}),
      Event.deleteMany({}),
      Registration.deleteMany({}),
      Notification.deleteMany({}),
      EventResult.deleteMany({}),
      Certificate.deleteMany({}),
    ]);

    // 1. Seed Core Academic Categories
    console.log('[Seed] Seeding Academic Categories...');
    await Category.insertMany([
      {
        name: 'Hackathons',
        slug: 'hackathons',
        description: 'Intense 24 to 48-hour collaborative software engineering and hardware build challenges.',
        icon: 'Code2',
        color: '#35D6C2',
        isActive: true,
      },
      {
        name: 'Technical Workshops',
        slug: 'workshops',
        description: 'Hands-on practical training led by leading professors, researchers, and domain experts.',
        icon: 'Cpu',
        color: '#B8E879',
        isActive: true,
      },
      {
        name: 'Seminars & Keynotes',
        slug: 'seminars',
        description: 'Scholarly discussions, invited lectures, and deep dives into contemporary academic topics.',
        icon: 'Presentation',
        color: '#38BDF8',
        isActive: true,
      },
      {
        name: 'Competitions',
        slug: 'competitions',
        description: 'Coding challenges, algorithmic contests, and engineering problem-solving tournaments.',
        icon: 'Trophy',
        color: '#FACC15',
        isActive: true,
      },
      {
        name: 'Conferences & Symposiums',
        slug: 'conferences',
        description: 'Peer-reviewed research presentations, track sessions, and scholarly paper symposiums.',
        icon: 'BookOpen',
        color: '#818CF8',
        isActive: true,
      },
      {
        name: 'Research Colloquiums',
        slug: 'research',
        description: 'Doctoral consortiums, interdisciplinary research forums, and poster presentations.',
        icon: 'Microscope',
        color: '#35D6C2',
        isActive: true,
      },
    ]);

    // 2. Seed Only the Initial Platform Administrator Account
    // All organizers and student users are registered by the user directly.
    console.log('[Seed] Creating initial Administrator account...');
    await User.create({
      name: 'System Administrator',
      email: 'admin@eventnavigator.ac.in',
      password: 'Admin@12345',
      role: 'admin',
      department: 'Platform Administration',
      bio: 'Platform Administrator overseeing academic event coordination and institutional compliance.',
      isActive: true,
    });

    console.log('\n======================================================');
    console.log('   EVENTNAVIGATOR DATABASE INITIALIZED CLEANLY!       ');
    console.log('======================================================');
    console.log('  - Academic Categories: 6 seeded');
    console.log('  - Organizers & Users:  0 (ready for manual sign-up)');
    console.log('  - Admin Account:       admin@eventnavigator.ac.in');
    console.log('======================================================\n');

    await disconnectDB();
    process.exit(0);
  } catch (error) {
    console.error('[Seed Error]:', error);
    await disconnectDB();
    process.exit(1);
  }
};

seedData();
