export interface ArticleData {
  id: string;
  category: string;
  region: string;
  title: string;
  description: string;
  timeAgo: string;
  readTime: string;
  author: string;
  date: string;
  left: number;
  center: number;
  right: number;
  sources: number;
  imageCaption: string;
  paragraphs: string[];
  aiSummary: string[];
  sourceList: { name: string; bias: "Left" | "Center" | "Right" }[];
}

export const articles: ArticleData[] = [
  {
    id: "1",
    category: "Politics",
    region: "United States",
    title: "Trump Sends Iran Revised Peace Proposal With Tougher Terms: Report",
    description: "The proposal includes stricter limits on uranium enrichment and enhanced verification measures.",
    timeAgo: "2h ago",
    readTime: "12 min read",
    author: "David Morgan",
    date: "May 31, 2026",
    left: 20,
    center: 31,
    right: 49,
    sources: 12,
    imageCaption: "President Donald Trump in the Cabinet Room at the White House, Washington, D.C., May 30, 2026. Photo: Andrew Harrer/Getty Images",
    paragraphs: [
      "The Trump administration has sent Iran a revised nuclear deal proposal that includes tougher terms on uranium enrichment and stronger verification measures, according to a report published Saturday.",
      "The new proposal, delivered through intermediaries in Oman, requires Iran to halt all uranium enrichment on its soil and ship its stockpile of enriched uranium out of the country. It also demands unrestricted access for international inspectors to all Iranian nuclear facilities, including military sites.",
      "This is a take-it-or-leave-it proposal, a senior administration official told the Wall Street Journal. The President wants a deal, but he will not accept a weak agreement that puts America or our allies at risk.",
      "Iran has not yet officially responded to the proposal. However, Iranian Foreign Minister Hossein Amir-Abdollahian said last week that any deal must respect Iran's right to peaceful nuclear energy and include the lifting of all U.S. sanctions.",
      "The revised proposal comes after several rounds of indirect talks between U.S. and Iranian officials failed to produce a breakthrough. The Trump administration has warned that if diplomacy fails, it is prepared to take other action to prevent Iran from obtaining a nuclear weapon.",
      "European allies have urged both sides to continue negotiations. We believe diplomacy is still the best path forward, said a spokesperson for the EU's foreign policy chief.",
      "Israel, which has long opposed the 2015 nuclear deal with Iran, praised the Trump administration's tougher stance. This is the kind of leadership that was missing in the past, said Israeli Prime Minister Benjamin Netanyahu in a statement.",
      "The fate of the proposal now rests with Iran, as global attention remains focused on whether a new nuclear agreement can be reached—or if tensions will escalate further."
    ],
    aiSummary: [
      "The Trump administration has sent Iran a revised nuclear deal proposal with tougher terms, including a complete halt to uranium enrichment and the removal of enriched uranium stockpiles.",
      "The proposal also demands unrestricted inspector access to all nuclear sites, including military facilities.",
      "Iran has not responded officially but says any deal must respect its right to peaceful nuclear energy and include sanctions relief.",
      "The U.S. warns it is prepared to take other action if diplomacy fails, while European allies urge continued negotiations.",
      "Israel supports the tougher stance, praising the administration's determination to prevent Iran from acquiring nuclear weapons."
    ],
    sourceList: [
      { name: "Fox News", bias: "Right" },
      { name: "The Wall Street Journal", bias: "Center" },
      { name: "Reuters", bias: "Center" },
      { name: "BBC", bias: "Center" },
      { name: "CNN", bias: "Left" },
      { name: "The New York Times", bias: "Center" },
      { name: "The Washington Post", bias: "Center" },
      { name: "Newsmax", bias: "Right" }
    ]
  },
  {
    id: "2",
    category: "Health",
    region: "United States",
    title: "Researchers Make Case for Grapes as a 'Superfood' After Review of Health Evidence",
    description: "New findings suggest regular grape consumption boosts metabolic pathways and support long-term heart health.",
    timeAgo: "4h ago",
    readTime: "5 min read",
    author: "Elena Rostova",
    date: "May 30, 2026",
    left: 18,
    center: 42,
    right: 40,
    sources: 7,
    imageCaption: "Fresh red and green grapes on a wooden table, highlighting their antioxidant-rich skin. Photo: Jane Doe/Unsplash",
    paragraphs: [
      "A comprehensive review of dietary trials has concluded that grapes possess chemical qualities that justify labeling them as a superfood, highlighting benefits to the vascular system and cellular longevity.",
      "Researchers analyzed data from over 30 clinical and observational cohorts, finding that polyphenol compounds found in grape skins directly reduce markers of chronic vascular inflammation.",
      "The study recommends a daily intake of approximately one to two cups of fresh grapes to achieve these metabolic benefits, which were observed across diverse age groups.",
      "Some medical experts suggest caution, noting that while the antioxidant benefits are clear, grapes also contain natural sugars that must be balanced in diabetic diets."
    ],
    aiSummary: [
      "A clinical review of health studies suggests regular grape consumption significantly improves cardiovascular markers and reduces inflammation.",
      "Polyphenols in grape skins are identified as the primary drivers of these vascular benefits.",
      "A daily intake of 1-2 cups is recommended for optimal metabolic effects.",
      "Some nutritionists advise moderating intake due to natural sugar levels."
    ],
    sourceList: [
      { name: "Healthline", bias: "Center" },
      { name: "WebMD", bias: "Center" },
      { name: "Mayo Clinic News", bias: "Center" },
      { name: "The Times", bias: "Right" },
      { name: "The Guardian", bias: "Left" }
    ]
  },
  {
    id: "3",
    category: "Science",
    region: "Switzerland",
    title: "CERN Finds High-Significance Hint of Physics Beyond Standard Model",
    description: "Scientists report anomalous decay patterns in b-mesons that could confirm the existence of a new fundamental force.",
    timeAgo: "6h ago",
    readTime: "8 min read",
    author: "Marc Dubois",
    date: "May 29, 2026",
    left: 16,
    center: 62,
    right: 22,
    sources: 8,
    imageCaption: "A cross-section view of the Large Hadron Collider tunnels near Geneva, Switzerland. Photo: CERN Media Services",
    paragraphs: [
      "Physicists at the Large Hadron Collider have reported anomalous measurements that deviate from standard model predictions at a confidence level of 4.1 sigma.",
      "The anomaly involves the decay of bottom mesons into leptons, showing a preference for electrons over muons that violates the principle of lepton flavor universality.",
      "If the result is confirmed at the 5-sigma threshold, it would establish the existence of a new fundamental force particle, potentially a leptoquark or a Z-prime boson.",
      "Collaborators emphasize that more analysis of collision runs is ongoing to rule out statistical fluctuations or detector calibration biases."
    ],
    aiSummary: [
      "CERN researchers have detected an anomaly in bottom meson decay at a 4.1 sigma significance level.",
      "This decay pattern violates lepton flavor universality, a core tenet of the Standard Model.",
      "If confirmed, it points to the existence of a new fundamental force particle.",
      "Further data collection is required to reach the 5-sigma discovery threshold."
    ],
    sourceList: [
      { name: "Nature News", bias: "Center" },
      { name: "Scientific American", bias: "Center" },
      { name: "BBC Science", bias: "Center" },
      { name: "New Scientist", bias: "Center" },
      { name: "PHYS.org", bias: "Center" }
    ]
  }
];

export function getArticleById(id: string): ArticleData {
  return articles.find((a) => a.id === id) || articles[0];
}

