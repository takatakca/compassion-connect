import type { Campaign } from "./types";

import legalMontreal from "@/assets/seed/legal-montreal.jpg";
import hockeyScarborough from "@/assets/seed/hockey-scarborough.jpg";
import housingTroisRivieres from "@/assets/seed/housing-trois-rivieres.jpg";
import vanCalgary from "@/assets/seed/van-calgary.jpg";
import medicalHalifax from "@/assets/seed/medical-halifax.jpg";
import trainingWinnipeg from "@/assets/seed/training-winnipeg.jpg";
import pMarc from "@/assets/seed/p-marc.jpg";
import pDwayne from "@/assets/seed/p-dwayne.jpg";
import pSamuel from "@/assets/seed/p-samuel.jpg";
import pAhmed from "@/assets/seed/p-ahmed.jpg";
import pKyle from "@/assets/seed/p-kyle.jpg";
import pJp from "@/assets/seed/p-jp.jpg";

/**
 * Father-first seed stories. Every campaign belongs to a father and states,
 * in plain language, what his children need.
 */
export const SEED_CAMPAIGNS: Campaign[] = [
  {
    id: "seed-1",
    title: "Help Marc-André stay in his daughters' lives",
    story:
      "Marc-André has been a present, hands-on father to Léa and Rosalie for eleven years. After a separation turned into a contested custody process, the legal costs arrived faster than a warehouse salary can carry them. He is not asking for sympathy — he is asking for the means to keep showing up: filing costs, a family-law consultation, and the gas money for the drive to see his girls every second weekend. Fathers who stay present raise children who stay steady. Every dollar buys him another day at the table.",
    category: "Legal-resource costs",
    need_label: "Custody & legal costs",
    goal_amount: 18000,
    raised_amount: 11840,
    city: "Montréal",
    province: "QC",
    cover_image_url: legalMontreal,
    urgency: "critical",
    status: "active",
    featured: true,
    donation_count: 264,
    organizer_name: "Marc-André Lévesque",
    organizer_avatar_url: pMarc,
    organizer_context: "Father of two · Montréal, QC",
    created_at: "2026-07-12T10:00:00Z",
  },
  {
    id: "seed-2",
    title: "Get Malik back on the ice with his dad",
    story:
      "Dwayne has coached his son Malik on outdoor rinks since the boy could stand. This year, after a layoff at the distribution centre, registration and equipment were the first things to go. Malik has not said a word about it, which is somehow worse. We are raising the cost of a season: registration, skates that actually fit, a helmet, and the team fees. Hockey is not a luxury for this family — it is the two hours a week where a father and his son are simply, completely fine.",
    category: "Children's sports",
    need_label: "Season fees & equipment",
    goal_amount: 4200,
    raised_amount: 3180,
    city: "Scarborough",
    province: "ON",
    cover_image_url: hockeyScarborough,
    urgency: "urgent",
    status: "active",
    featured: true,
    donation_count: 148,
    organizer_name: "Dwayne Osei",
    organizer_avatar_url: pDwayne,
    organizer_context: "Father of one · Scarborough, ON",
    created_at: "2026-08-02T15:30:00Z",
  },
  {
    id: "seed-3",
    title: "A first apartment where Samuel's kids can sleep over",
    story:
      "Samuel spent eight months in a rooming house after his marriage ended, which meant his children could visit but never stay. He has now been approved for a two-bedroom in Trois-Rivières — an address where Camille and Théo finally get their own beds. What he does not have is the first month, the deposit, and the basics: mattresses, a table, dishes, curtains. Housing is the difference between a father who visits and a father who parents. Help us hand him the keys with the place already livable.",
    category: "Housing stability",
    need_label: "Deposit, beds & essentials",
    goal_amount: 9500,
    raised_amount: 6720,
    city: "Trois-Rivières",
    province: "QC",
    cover_image_url: housingTroisRivieres,
    urgency: "urgent",
    status: "active",
    featured: true,
    donation_count: 203,
    organizer_name: "Samuel Bergeron",
    organizer_avatar_url: pSamuel,
    organizer_context: "Father of two · Trois-Rivières, QC",
    created_at: "2026-08-11T09:00:00Z",
  },
  {
    id: "seed-4",
    title: "Fix Ahmed's work van — it is the whole family's income",
    story:
      "Ahmed has run a one-man flooring business in Calgary for nine years, and every contract he takes depends on the van in this photo. The transmission failed in the first week of school. No van means no jobs, no jobs means no rent, and no rent means his three kids move again. The repair quote is $6,800. He has never asked anyone for anything, and it took his sister to start this page. Getting a working father back to work is the cheapest, most effective help there is.",
    category: "Transportation",
    need_label: "Vehicle repair to keep working",
    goal_amount: 6800,
    raised_amount: 2410,
    city: "Calgary",
    province: "AB",
    cover_image_url: vanCalgary,
    urgency: "urgent",
    status: "active",
    featured: false,
    donation_count: 97,
    organizer_name: "Ahmed Haddad",
    organizer_avatar_url: pAhmed,
    organizer_context: "Father of three · Calgary, AB",
    created_at: "2026-08-18T08:30:00Z",
  },
  {
    id: "seed-5",
    title: "Help Kyle be there for every one of Nora's treatments",
    story:
      "Nora is two. Her cardiology team is in Halifax; her home is three hours away. Kyle has used every unpaid day his employer will allow, and the family is now choosing between fuel, parking, hospital meals and rent. This fundraiser covers travel, accommodation near the hospital, and the income he loses each time he chooses his daughter over a shift. No father should have to price out sitting beside his child's bed. Thank you for making the decision easy for him.",
    category: "Medical / family needs",
    need_label: "Treatment travel & lost income",
    goal_amount: 21000,
    raised_amount: 15630,
    city: "Halifax",
    province: "NS",
    cover_image_url: medicalHalifax,
    urgency: "critical",
    status: "active",
    featured: true,
    donation_count: 411,
    organizer_name: "Kyle Nakamura",
    organizer_avatar_url: pKyle,
    organizer_context: "Father of one · Halifax, NS",
    created_at: "2026-08-21T12:00:00Z",
  },
  {
    id: "seed-6",
    title: "Certify Jean-Philippe as a welder before the winter intake",
    story:
      "After sixteen years on the line, Jean-Philippe was laid off in March. He has a spot in a certified welding program in Winnipeg starting in eight weeks — a trade with real demand, real wages, and a schedule that lets him keep his kids on weekends. Tuition, safety gear and eight weeks of groceries stand between him and the rest of his working life. This is not charity, it is a bridge. He intends to pay it forward by mentoring the next father through REVERS.",
    category: "Employment & rebuilding",
    need_label: "Tuition, gear & bridge costs",
    goal_amount: 12400,
    raised_amount: 4980,
    city: "Winnipeg",
    province: "MB",
    cover_image_url: trainingWinnipeg,
    urgency: "normal",
    status: "active",
    featured: false,
    donation_count: 132,
    organizer_name: "Jean-Philippe Cardinal",
    organizer_avatar_url: pJp,
    organizer_context: "Father of two · Winnipeg, MB",
    created_at: "2026-08-26T14:00:00Z",
  },
];

export const CATEGORY_META: Record<string, { emoji: string; description: string }> = {
  "Family emergency": { emoji: "🚨", description: "When life breaks fast" },
  "Food & essentials": { emoji: "🛒", description: "Groceries and basics" },
  "Children's sports": { emoji: "🏒", description: "Registration, gear, teams" },
  Education: { emoji: "🎓", description: "School, supplies, tuition" },
  "Medical / family needs": { emoji: "🏥", description: "Care, travel, equipment" },
  "Housing stability": { emoji: "🏠", description: "A home his kids can stay in" },
  Transportation: { emoji: "🚗", description: "Getting to work and to his kids" },
  "Employment & rebuilding": { emoji: "🛠️", description: "Training and a way forward" },
  "Legal-resource costs": { emoji: "⚖️", description: "Staying present in their lives" },
  "Father & child activities": { emoji: "🎣", description: "Rebuilding the bond" },
  "Community project": { emoji: "🤝", description: "Fathers helping fathers" },
  "Other approved support": { emoji: "❤️", description: "Reviewed case by case" },
};
