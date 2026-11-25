import Image from "next/image";
import type { BrandStory as Story } from "@/features/content/brand-story";

/** Brand story written by the owner in the admin panel, drawn as the deep green full-width band of the home page. Not drawn until a title and text exist. */
export function BrandStory({ story }: { story: Story }) {
  const { image } = story;
  return (
    <section aria-labelledby="story-title" className="mt-12 bg-primary lg:mt-16">
      <div className={`mx-auto grid max-w-[1200px] items-center gap-8 px-5 py-12 lg:px-8 lg:py-16 ${image ? "lg:grid-cols-2 lg:gap-14" : ""}`}>
        {image?.width && image.height ? (
          <Image src={image.src} alt={image.alt} width={image.width} height={image.height}
            sizes="(min-width: 1024px) 560px, 100vw" className="h-auto w-full rounded-card" />
        ) : null}
        <div>
          <h2 id="story-title" className="mb-4 text-[22px] font-semibold leading-8 text-white lg:text-3xl lg:leading-10">{story.title}</h2>
          {story.body.split(/\n{2,}/).map((paragraph) => (
            <p key={paragraph} className="mb-3 whitespace-pre-line text-base leading-7 text-white/90 lg:text-[17px] lg:leading-[30px]">{paragraph}</p>
          ))}
        </div>
      </div>
    </section>
  );
}
