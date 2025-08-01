import Image from "next/image"
import Link from "next/link"
import { Card, CardContent } from "@/components/ui/card"
import { ExternalLinkIcon } from "lucide-react"

interface CardWithImageProps {
  source: string
  date: string
  title: string
  description: string
  tags: { text: string; className: string }[]
  imageSrc: string
  imageAlt: string
}

export default function CardWithImage({
  source,
  date,
  title,
  description,
  tags,
  imageSrc,
  imageAlt,
}: CardWithImageProps) {
  return (
    <Card className="w-full max-w-sm rounded-xl overflow-hidden border-transparent">
      <Image
        src={imageSrc || "/placeholder.svg"}
        alt={imageAlt}
        width={400}
        height={250}
        className="w-full h-auto object-cover rounded-xl"
      />
      <CardContent className="p-4 mx-[-13px]">
        <div className="text-sm mb-2 text-purple-600">
          <span className="font-semibold">{source}</span> • {date}
        </div>
        <h3 className="text-xl font-bold mb-2 flex items-center justify-between">
          <Link href="#" className="hover:underline">
            {title}
          </Link>
          <ExternalLinkIcon className="w-4 h-4 text-muted-foreground ml-2" />
        </h3>
        <p className="text-muted-foreground text-base mb-4 line-clamp-3">{description}</p>
        <div className="flex flex-wrap gap-2">
          {tags.map((tag, index) => (
            <span key={index} className={`px-3 py-1 rounded-full text-sm font-medium ${tag.className}`}>
              {tag.text}
            </span>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
