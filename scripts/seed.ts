import { db } from '../server/db';
import { events, adminUsers, subscribers } from '../shared/schema';
import bcrypt from 'bcrypt';
import { makeDedupeHash } from '../server/utils/dedupe';

async function main() {
  console.log('🌱 Seeding database...');
  
  // Create admin user
  const hashedPassword = await bcrypt.hash('admin123', 12);
  const [admin] = await db.insert(adminUsers).values({
    email: 'admin@hackdiscover.com',
    password: hashedPassword,
    name: 'Admin User',
    role: 'admin'
  }).onConflictDoNothing().returning();
  
  if (admin) {
    console.log('✅ Created admin user:', admin.email);
  } else {
    console.log('ℹ️  Admin user already exists');
  }
  
  // Sample events from the requirements
  const sampleEvents = [
    {
      title: 'Hackathon 2025 (CUST) – AI for Sustainable Future',
      organizerName: 'Capital University of Science & Technology',
      registrationUrl: 'https://hackathon.cust.edu.pk/registration',
      sourceUrl: 'https://hackathon.cust.edu.pk/',
      description: 'Join us for an innovative hackathon focused on AI solutions for sustainable development. Build applications that can make a real impact on environmental challenges.',
      startDatetime: new Date('2025-05-16T09:00:00'),
      endDatetime: new Date('2025-05-17T18:00:00'),
      city: 'Islamabad',
      venue: 'CUST Campus',
      format: 'offline' as const,
      tags: 'AI/ML, Sustainability, Innovation',
      prize: 'PKR 500,000 total prizes',
      contactEmail: 'hackathon@cust.edu.pk',
      status: 'upcoming' as const,
      verified: true
    },
    {
      title: 'ULEFUSA-UET Generative AI Training & Hackathon Summer 2025',
      organizerName: 'ULEFUSA & UET Lahore',
      registrationUrl: 'https://pakangels.com/ULEFUSAGen-AI',
      sourceUrl: 'https://ulefusa.org/ulefusa-genai-cohort-2/',
      description: 'A comprehensive training program followed by an intensive hackathon focusing on Generative AI technologies and applications.',
      startDatetime: new Date('2025-06-22T10:00:00'),
      endDatetime: new Date('2025-07-31T16:00:00'),
      city: 'Lahore',
      format: 'hybrid' as const,
      tags: 'AI/ML, Generative AI, Training',
      prize: 'Training certificates + PKR 300,000 prizes',
      status: 'upcoming' as const,
      verified: true
    },
    {
      title: 'Surge\'25 – UMT Hackathon',
      organizerName: 'GDGoC UMT Lahore',
      registrationUrl: 'https://gdg.community.dev/events/details/.../surge25/',
      sourceUrl: 'https://gdg.community.dev/events/details/google-gdg-on-campus-university-of-management-and-technology-lahore-pakistan-presents-surge25/',
      description: 'Annual hackathon organized by Google Developer Groups on Campus. Focus on innovative solutions using Google technologies.',
      startDatetime: new Date('2025-10-15T08:00:00'),
      endDatetime: new Date('2025-10-16T20:00:00'),
      city: 'Lahore',
      venue: 'UMT Campus',
      format: 'offline' as const,
      tags: 'Web Development, Mobile Apps, Google Tech',
      prize: 'Google swag + PKR 200,000',
      status: 'upcoming' as const,
      verified: true
    },
    {
      title: 'RISC-V Hackathon Hub – UIT Karachi',
      organizerName: 'RISC-V APAC / MERL UIT',
      registrationUrl: 'https://community.riscv.org/events/details/risc-v-international-risc-v-apac-presents-risc-v-hackathon-hub-karachi-pakistan/',
      sourceUrl: 'https://community.riscv.org/events/details/risc-v-international-risc-v-apac-presents-risc-v-hackathon-hub-karachi-pakistan/',
      description: 'Explore RISC-V open-source processor architecture through hands-on development and innovative hardware/software solutions.',
      startDatetime: new Date('2025-04-12T09:00:00'),
      endDatetime: new Date('2025-04-13T17:00:00'),
      city: 'Karachi',
      venue: 'UIT Karachi',
      format: 'offline' as const,
      tags: 'Hardware, RISC-V, Open Source',
      prize: 'RISC-V development boards + $5,000 USD',
      status: 'upcoming' as const,
      verified: true
    },
    {
      title: 'Fintech Innovation Hackathon',
      organizerName: 'Faysal Bank / Habib University',
      description: 'Develop innovative fintech solutions addressing Pakistan\'s financial inclusion challenges. Focus on mobile banking, digital payments, and blockchain.',
      startDatetime: new Date('2025-03-20T10:00:00'),
      endDatetime: new Date('2025-03-22T18:00:00'),
      city: 'Karachi',
      venue: 'Habib University',
      format: 'offline' as const,
      tags: 'Fintech, Blockchain, Mobile Banking',
      prize: 'PKR 1,000,000 total prizes',
      status: 'pending' as const,
      verified: false
    },
    {
      title: 'GreenTech Hackathon – Sustainability Challenge',
      organizerName: 'Pakistan Environmental Foundation',
      description: 'Build technology solutions for environmental sustainability. Focus on climate monitoring, waste management, and renewable energy.',
      startDatetime: new Date('2025-04-05T08:00:00'),
      endDatetime: new Date('2025-04-06T19:00:00'),
      city: 'Islamabad',
      format: 'hybrid' as const,
      tags: 'Sustainability, IoT, Climate Tech',
      prize: 'PKR 400,000 + internship opportunities',
      status: 'pending' as const,
      verified: false
    }
  ];
  
  // Insert events with deduplication
  let createdCount = 0;
  for (const eventData of sampleEvents) {
    const dedupeHash = makeDedupeHash({
      title: eventData.title,
      startDatetime: eventData.startDatetime,
      organizerName: eventData.organizerName,
      city: eventData.city
    });
    
    const [event] = await db.insert(events).values({
      ...eventData,
      dedupeHash
    }).onConflictDoNothing().returning();
    
    if (event) {
      createdCount++;
      console.log(`✅ Created event: ${event.title}`);
    }
  }
  
  if (createdCount === 0) {
    console.log('ℹ️  All sample events already exist');
  } else {
    console.log(`✅ Created ${createdCount} sample events`);
  }
  
  // Create a sample subscriber
  const [subscriber] = await db.insert(subscribers).values({
    email: 'demo@example.com',
    cityFilter: 'islamabad',
    tagsFilter: 'ai/ml,fintech',
    confirmed: true
  }).onConflictDoNothing().returning();
  
  if (subscriber) {
    console.log('✅ Created sample subscriber:', subscriber.email);
  }
  
  console.log('🎉 Database seeding completed!');
  console.log('\n📋 Summary:');
  console.log('- Admin login: admin@hackdiscover.com / admin123');
  console.log('- Sample events created with verified and pending statuses');
  console.log('- Sample subscriber for testing email alerts');
}

main().catch(console.error);