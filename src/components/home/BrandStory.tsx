import Image from "next/image";
import type { BrandStory as Story } from "@/features/content/brand-story";

/** Brand story written by the owner in the admin panel, drawn as a soft green panel with the photo beside the text. Not drawn until a title and text exist. */
export function BrandStory({ story }: { story: Story }) {
  const { image } = story;
  return (
    <section aria-labelledby="story-title" className="sf-container mt-14 lg:mt-20">
      <div className={`grid items-center gap-8 rounded-panel border border-line bg-soft p-6 sm:p-10 lg:p-14 ${image ? "lg:grid-cols-2 lg:gap-14" : ""}`}>
        {image?.width && image.height ? (
          <Image src={image.src} alt={image.alt} width={image.width} height={image.height}
            sizes="(min-width: 1024px) 520px, 100vw" className="h-auto w-full rounded-2xl shadow-lift" />
        ) : null}
        <div>
          <h2 id="story-title" className="mb-4 text-[24px] font-semibold leading-9 text-heading lg:text-[32px] lg:leading-[44px]">{story.title}</h2>
          {story.body.split(/\n{2,}/).map((paragraph) => (
            <p key={paragraph} className="mb-3 whitespace-pre-line text-base leading-7 text-body lg:text-[17px] lg:leading-[30px]">{paragraph}</p>
          ))}
        </div>
      </div>
    </section>
  );
}
