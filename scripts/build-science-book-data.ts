import { mkdirSync, writeFileSync } from "node:fs";
import { SCIENCE_BOOKS } from "../src/lib/books/catalog";
import { BOOK_SPREAD_TITLES } from "../src/lib/books/popupBook";
import { bookPageActivities } from "../src/lib/books/pageActivities";
import { videoForReaction } from "../src/lib/experimentVideos";
import { videoPoster } from "../src/lib/videoPosters";
import {
  PLANT_CELL_ORGANELLES,
  ANIMAL_CELL_ORGANELLES,
} from "../src/components/biology/data/organellesData";

const books = SCIENCE_BOOKS.filter((book) => book.id !== "physics").map(
  (book) => ({
    ...book,
    lessons: book.lessons.map((lesson) => {
      const clip = lesson.videoPair && videoForReaction(...lesson.videoPair);
      const ids =
        lesson.scene === "animal"
          ? ["animal-plasma-membrane", "animal-mitochondrion", "animal-golgi"]
          : lesson.scene === "photosynthesis"
            ? ["chloroplast", "nucleus"]
            : ["chloroplast", "nucleus", "vacuole"];
      const organelles =
        lesson.scene === "animal"
          ? ANIMAL_CELL_ORGANELLES
          : PLANT_CELL_ORGANELLES;
      return {
        ...lesson,
        activities: bookPageActivities(lesson.scene).map((activity, index) => ({
          ...activity,
          id: `${lesson.id}/${index + 1}`,
        })),
        hotspots: lesson.hotspots.map((point, i) => ({
          ...point,
          ...(["plant", "animal", "photosynthesis"].includes(lesson.scene)
            ? {
                position: organelles.find((item) => item.id === ids[i])
                  ?.hotspots?.[0]?.position,
              }
            : {}),
        })),
        ...(clip
          ? { video: { title: clip.title, poster: videoPoster(clip.url)?.src } }
          : {}),
      };
    }),
  }),
);
mkdirSync("public/native-physics-book", { recursive: true });
writeFileSync(
  "public/native-physics-book/science-catalog.json",
  JSON.stringify({ spreads: BOOK_SPREAD_TITLES, books }, null, 2) + "\n",
);
console.log(
  "Built Chemistry/Biology content for the shared native book engine: 12 lessons, 72 spreads.",
);
