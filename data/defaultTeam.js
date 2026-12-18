const initialTeamMembers = [
  {
    slug: 'ariana-khan',
    name: 'Ariana Khan',
    role: 'Lead Detailer',
    department: 'Paint & Interior',
    experience: '8 years',
    vehiclesServiced: '1,600+',
    rating: 5.0,
    image:
      'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=900&q=85',
    specialty: 'Multi-stage paint correction and luxury cabin restoration',
    bio: 'Ariana leads studio quality control and precision paint correction, ensuring swirl-free finishes and spotless leather restoration on every flagship booking.',
    certifications: ['IDA Certified Detailer', 'Leather Restoration Pro', 'Multi-Stage Polish'],
    highlights: [
      {
        title: 'Multi-point paint depth inspection',
        desc: 'Measures clear-coat thickness across every panel before machine polishing begins.',
      },
      {
        title: 'Swirl & oxidation removal',
        desc: 'Uses dual-action rotary precision to restore deep showroom clarity safely.',
      },
      {
        title: 'Luxury leather & fabric care',
        desc: 'pH-balanced conditioning keeps Nappa leather matte, supple, and crack-free.',
      },
      {
        title: 'Final studio light sign-off',
        desc: 'Every vehicle passes an LED inspection bay check prior to customer handover.',
      },
    ],
    recommendedServiceSlug: 'luxury-car-detailing',
    displayOrder: 1,
    isActive: true,
  },
  {
    slug: 'nabil-ahmed',
    name: 'Nabil Ahmed',
    role: 'Wash & Care Specialist',
    department: 'Exterior & Foam',
    experience: '6 years',
    vehiclesServiced: '2,100+',
    rating: 4.9,
    image:
      'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=900&q=85',
    specialty: 'Snow foam wash, undercarriage care, and scratch-free drying',
    bio: 'Nabil oversees rapid wash bays and eco-friendly foam treatments, turning dusty daily commuters into crisp, road-ready vehicles on tight schedules.',
    certifications: ['Two-Bucket Wash Master', 'Engine Bay Safe Care', 'Eco Wash Lead'],
    highlights: [
      {
        title: 'Pre-wash grit & mud flush',
        desc: 'High-pressure undercarriage and arch rinse removes abrasive grime before contact.',
      },
      {
        title: 'pH-neutral snow foam blanket',
        desc: 'Lifts traffic film gently without stripping existing wax or ceramic layers.',
      },
      {
        title: 'Safe engine bay degreasing',
        desc: 'Protects sensitive electronics while restoring clean matte plastics under the hood.',
      },
      {
        title: 'Microfiber & blower dry',
        desc: 'Zero-drag drying prevents water spots on mirrors, badges, and dark paint.',
      },
    ],
    recommendedServiceSlug: 'premium-full-wash',
    displayOrder: 2,
    isActive: true,
  },
  {
    slug: 'maya-rahman',
    name: 'Maya Rahman',
    role: 'Customer Experience Manager',
    department: 'Studio Concierge',
    experience: '5 years',
    vehiclesServiced: '3,400+',
    rating: 4.9,
    image:
      'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=900&q=85',
    specialty: 'Priority scheduling, fleet accounts, and transparent booking support',
    bio: 'Maya coordinates bay capacity, corporate fleet plans, and member updates so every appointment starts on time with zero guesswork.',
    certifications: ['Fleet Operations Lead', 'Concierge Support', 'Quality Assurance'],
    highlights: [
      {
        title: 'Tailored package matching',
        desc: 'Recommends the ideal cleaning level based on vehicle condition and budget.',
      },
      {
        title: 'Live appointment coordination',
        desc: 'Keeps arrival slots smooth and sends timely updates from check-in to pickup.',
      },
      {
        title: 'Corporate & fleet scheduling',
        desc: 'Builds recurring maintenance calendars for multi-vehicle business teams.',
      },
      {
        title: 'Post-service feedback care',
        desc: 'Follows up on member reviews to maintain consistent five-star standards.',
      },
    ],
    recommendedServiceSlug: 'monthly-cleaning-subscription',
    displayOrder: 3,
    isActive: true,
  },
  {
    slug: 'imran-hossain',
    name: 'Imran Hossain',
    role: 'Ceramic Coating Expert',
    department: 'Paint Protection',
    experience: '7 years',
    vehiclesServiced: '1,250+',
    rating: 5.0,
    image:
      'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=900&q=85',
    specialty: 'SiO2 ceramic coating, PPF installation, and hydrophobic shielding',
    bio: 'Imran specializes in long-term ceramic armor and paint protection film, safeguarding new and restored vehicles against UV heat and city fallout.',
    certifications: ['Ceramic Pro Installer', 'PPF Precision Fit', 'UV Curing Specialist'],
    highlights: [
      {
        title: 'Chemical decontamination & clay bar',
        desc: 'Removes embedded iron particles so ceramic bonds cleanly to bare clear coat.',
      },
      {
        title: 'Controlled bay ceramic application',
        desc: 'Applies even SiO2 layers under temperature-controlled studio lighting.',
      },
      {
        title: 'Hydrophobic glass & trim seal',
        desc: 'Boosts wet-weather visibility and prevents exterior plastics from fading.',
      },
      {
        title: 'Aftercare maintenance guidance',
        desc: 'Provides clear wash routines and follow-up topper checks to maximize longevity.',
      },
    ],
    recommendedServiceSlug: 'ceramic-coating',
    displayOrder: 4,
    isActive: true,
  },
];

module.exports = { initialTeamMembers };
