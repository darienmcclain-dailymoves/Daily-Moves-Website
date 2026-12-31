import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselPrevious,
  CarouselNext,
} from "@/components/ui/carousel";
import disciplineImg from "@/assets/mentality/discipline.jpeg";
import stepByStepImg from "@/assets/mentality/step-by-step.jpeg";
import focusOnMissionImg from "@/assets/mentality/focus-on-mission.jpeg";
import motivationDisciplineImg from "@/assets/mentality/motivation-discipline.jpeg";

const mentalityImages = [
  { id: 1, src: disciplineImg, alt: "Discipline", filename: "discipline.jpeg" },
  { id: 2, src: stepByStepImg, alt: "Step by Step", filename: "step-by-step.jpeg" },
  { id: 3, src: focusOnMissionImg, alt: "Focus on the Mission", filename: "focus-on-mission.jpeg" },
  { id: 4, src: motivationDisciplineImg, alt: "Motivation vs Discipline", filename: "motivation-discipline.jpeg" },
];

export function MentalitySection() {
  return (
    <section className="max-w-7xl mx-auto px-6 lg:px-12 mt-12">
      <h2 className="text-xl md:text-2xl font-bold text-foreground mb-6">
        Mentality <span className="text-muted-foreground">(Screensavers)</span>
      </h2>
      <Carousel opts={{ loop: true, align: "start" }} className="w-full">
        <CarouselContent className="-ml-3 md:-ml-4">
          {mentalityImages.map((image) => (
            <CarouselItem key={image.id} className="pl-3 md:pl-4 basis-2/5 md:basis-1/3 lg:basis-1/4">
              <a 
                href={image.src} 
                download={image.filename}
                className="block"
              >
                <div className="aspect-[2/3] overflow-hidden rounded-lg shadow-2xl cursor-pointer">
                  <img
                    src={image.src}
                    alt={image.alt}
                    className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
                  />
                </div>
              </a>
            </CarouselItem>
          ))}
        </CarouselContent>
        <CarouselPrevious className="left-2 md:left-4" />
        <CarouselNext className="right-2 md:right-4" />
      </Carousel>
    </section>
  );
}
