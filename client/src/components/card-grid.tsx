import CardWithImage from "./card-with-image"

const cardsData = [
  {
    source: "HSBC",
    date: "20 Jan 2025",
    title: "PayMe for Business",
    description: "How do you create compelling presentations that wow your colleagues and impress your managers?",
    tags: [
      { text: "Design", className: "bg-tag-design-bg text-tag-design-text" },
      { text: "Research", className: "bg-tag-research-bg text-tag-research-text" },
      { text: "Presentation", className: "bg-tag-presentation-bg text-tag-presentation-text" },
    ],
    imageSrc: "/images/smart-speaker.jpeg",
    imageAlt: "Grey smart speaker on a white surface",
  },
  {
    source: "Global Tech",
    date: "15 Feb 2025",
    title: "Future of AI in Finance",
    description: "Exploring the impact of artificial intelligence on financial markets and investment strategies.",
    tags: [
      { text: "AI", className: "bg-tag-research-bg text-tag-research-text" },
      { text: "Finance", className: "bg-tag-design-bg text-tag-design-text" },
      { text: "Strategy", className: "bg-tag-presentation-bg text-tag-presentation-text" },
    ],
    imageSrc: "/images/smart-speaker.jpeg",
    imageAlt: "Grey smart speaker on a white surface",
  },
  {
    source: "Innovate Corp",
    date: "01 Mar 2025",
    title: "Sustainable Urban Planning",
    description: "Designing eco-friendly cities for a greener future, focusing on infrastructure and community.",
    tags: [
      { text: "Urbanism", className: "bg-tag-design-bg text-tag-design-text" },
      { text: "Sustainability", className: "bg-tag-research-bg text-tag-research-text" },
    ],
    imageSrc: "/images/smart-speaker.jpeg",
    imageAlt: "Grey smart speaker on a white surface",
  },
  {
    source: "Health Solutions",
    date: "10 Apr 2025",
    title: "Telemedicine Revolution",
    description: "How digital health platforms are transforming patient care and accessibility worldwide.",
    tags: [
      { text: "Healthcare", className: "bg-tag-research-bg text-tag-research-text" },
      { text: "Technology", className: "bg-tag-presentation-bg text-tag-presentation-text" },
    ],
    imageSrc: "/images/smart-speaker.jpeg",
    imageAlt: "Grey smart speaker on a white surface",
  },
  {
    source: "EduTech Inc.",
    date: "22 May 2025",
    title: "Personalized Learning Paths",
    description: "Customizing educational experiences with adaptive technologies for better student outcomes.",
    tags: [
      { text: "Education", className: "bg-tag-design-bg text-tag-design-text" },
      { text: "Software", className: "bg-tag-research-bg text-tag-research-text" },
    ],
    imageSrc: "/images/smart-speaker.jpeg",
    imageAlt: "Grey smart speaker on a white surface",
  },
  {
    source: "Foodie Ventures",
    date: "05 Jun 2025",
    title: "The Rise of Plant-Based Cuisine",
    description: "Exploring culinary innovations and the growing popularity of plant-based diets globally.",
    tags: [
      { text: "Food", className: "bg-tag-presentation-bg text-tag-presentation-text" },
      { text: "Trends", className: "bg-tag-design-bg text-tag-design-text" },
    ],
    imageSrc: "/images/smart-speaker.jpeg",
    imageAlt: "Grey smart speaker on a white surface",
  },
]

export default function CardGrid() {
  return (
    <div className="flex justify-center p-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 max-w-7xl w-full">
        {cardsData.map((card, index) => (
          <CardWithImage key={index} {...card} />
        ))}
      </div>
    </div>
  )
}
