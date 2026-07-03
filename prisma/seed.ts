import { PrismaClient } from "@prisma/client";
import bcrypt from "bcrypt";

const prisma = new PrismaClient();

const TMDB_API_KEY = process.env.TMDB_API_KEY!;
const TMDB_BASE = "https://api.themoviedb.org/3";

async function fetchPopularMovies(pages = 3) {
  const genreRes = await fetch(`${TMDB_BASE}/genre/movie/list?api_key=${TMDB_API_KEY}&language=en-US`);
  const genreData: { genres: { id: number; name: string }[] } = await genreRes.json();
  const genreMap = new Map(genreData.genres.map((g) => [g.id, g.name]));

  const results: {
    tmdbId: number;
    title: string;
    posterPath: string | null;
    releaseYear: number | null;
    genres: string[];
    director: string | null;
    cast: string[];
  }[] = [];

  for (let page = 1; page <= pages; page++) {
    const res = await fetch(`${TMDB_BASE}/movie/popular?api_key=${TMDB_API_KEY}&language=en-US&page=${page}`);
    const data: { results: { id: number; title: string; poster_path: string | null; release_date: string | null; genre_ids: number[] }[] } = await res.json();

    for (const movie of data.results) {
      const creditsRes = await fetch(`${TMDB_BASE}/movie/${movie.id}/credits?api_key=${TMDB_API_KEY}`);
      const credits: { crew: { name: string; job: string }[]; cast: { name: string; order: number }[] } = await creditsRes.json();
      const director = credits.crew.find((c) => c.job === "Director")?.name ?? null;
      const cast = credits.cast.sort((a, b) => a.order - b.order).slice(0, 4).map((c) => c.name);

      results.push({
        tmdbId: movie.id,
        title: movie.title,
        posterPath: movie.poster_path,
        releaseYear: movie.release_date ? Number(movie.release_date.slice(0, 4)) : null,
        genres: movie.genre_ids.map((id) => genreMap.get(id)).filter((g): g is string => Boolean(g)),
        director,
        cast,
      });

      // Be polite to TMDB API
      await new Promise((r) => setTimeout(r, 100));
    }
  }

  return results;
}

const USERS = [
  { username: "cinephile_max", email: "max@example.com", avatarUrl: "https://api.dicebear.com/7.x/avataaars/svg?seed=max" },
  { username: "reelcritic", email: "reelcritic@example.com", avatarUrl: "https://api.dicebear.com/7.x/avataaars/svg?seed=reelcritic" },
  { username: "popcorn_sam", email: "sam@example.com", avatarUrl: "https://api.dicebear.com/7.x/avataaars/svg?seed=sam" },
  { username: "filmfanatic99", email: "fanatic@example.com", avatarUrl: "https://api.dicebear.com/7.x/avataaars/svg?seed=fanatic" },
  { username: "director_kat", email: "kat@example.com", avatarUrl: "https://api.dicebear.com/7.x/avataaars/svg?seed=kat" },
  { username: "oscarbait", email: "oscar@example.com", avatarUrl: "https://api.dicebear.com/7.x/avataaars/svg?seed=oscar" },
  { username: "nolan_fan", email: "nolan@example.com", avatarUrl: "https://api.dicebear.com/7.x/avataaars/svg?seed=nolan" },
  { username: "indie_watcher", email: "indie@example.com", avatarUrl: "https://api.dicebear.com/7.x/avataaars/svg?seed=indie" },
];

const THREAD_TEMPLATES = [
  (title: string) => `Just watched ${title} — completely blown away`,
  (title: string) => `${title} is massively overrated and here's why`,
  (title: string) => `${title} ending explained — what did it all mean?`,
  (title: string) => `Hot take: ${title} is one of the best films of the year`,
  (title: string) => `The cinematography in ${title} deserves more attention`,
  (title: string) => `Did anyone else catch the hidden details in ${title}?`,
  (title: string) => `${title} — worth watching in theaters or wait for streaming?`,
  (title: string) => `Ranking every performance in ${title}`,
  (title: string) => `${title} changed how I think about this genre`,
  (title: string) => `The soundtrack of ${title} is absolutely incredible`,
];

const REPLIES = [
  "Completely agree with everything you said. The direction was impeccable.",
  "I had mixed feelings about the third act. Felt a bit rushed to me.",
  "Watched it twice already and I still notice new things each time.",
  "The lead performance alone makes it worth your time. Absolutely captivating.",
  "I thought the pacing was a bit off in the middle but the ending saved it.",
  "This is exactly the kind of film we need more of right now.",
  "Honestly didn't expect much going in but I was pleasantly surprised.",
  "The cinematography is gorgeous. Every frame could be a painting.",
  "I think people are sleeping on the supporting cast here.",
  "Saw it with my partner and we couldn't stop talking about it on the drive home.",
  "Nah, I wasn't feeling it at all. Felt like style over substance to me.",
  "The score elevated every single scene. Composer deserves an award.",
  "I loved it but I can see why some people might find it slow.",
  "Best film I've seen this year, no contest.",
  "The writing is so sharp. Every line of dialogue does double duty.",
  "A bit overhyped if you ask me but still solid overall.",
  "The third act twist completely recontextualized everything. Mind blown.",
  "Watched it expecting to be bored and ended up staying for the full credits.",
  "The themes about identity and belonging hit differently after recent events.",
  "Already recommended it to five people. Instant classic in my book.",
  "I think the director's previous work was better but this is still worth seeing.",
  "Some scenes felt unnecessary but the overall package is still impressive.",
  "My new comfort film. I know it's weird but it just works for me.",
  "The practical effects are a refreshing change from all the CGI we get these days.",
  "Finally a film that treats its audience like adults.",
  "Not sure it sticks the landing but the journey is absolutely worth it.",
  "The ending divided my friend group right down the middle. Perfect for discussion.",
  "I want to see a director's cut so badly. Some scenes felt cut short.",
  "Cried three times. Not ashamed to admit it.",
  "One of those rare films where every department is firing on all cylinders.",
];

function pickRandom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function randomBetween(min: number, max: number) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function daysAgo(days: number) {
  return new Date(Date.now() - days * 24 * 60 * 60 * 1000);
}

async function main() {
  console.log("🗑️  Clearing database...");
  await prisma.threadView.deleteMany();
  await prisma.favorite.deleteMany();
  await prisma.comment.deleteMany();
  await prisma.thread.deleteMany();
  await prisma.movie.deleteMany();
  await prisma.user.deleteMany();

  console.log("👤 Creating users...");
  const passwordHash = await bcrypt.hash("password123", 10);
  const users = await Promise.all(
    USERS.map((u) =>
      prisma.user.create({
        data: { ...u, passwordHash },
      })
    )
  );

  console.log("🎬 Fetching movies from TMDB...");
  const movies = await fetchPopularMovies(2); // 2 pages = ~40 movies
  console.log(`  Fetched ${movies.length} movies`);

  // Pick 30 movies for threads
  const selectedMovies = movies.slice(0, 30);

  console.log("🎞️  Upserting movies into DB...");
  const dbMovies = [];
  for (const m of selectedMovies) {
    const dbMovie = await prisma.movie.upsert({
      where: { tmdbId: m.tmdbId },
      update: {},
      create: {
        tmdbId: m.tmdbId,
        title: m.title,
        posterPath: m.posterPath,
        releaseYear: m.releaseYear,
        genres: m.genres,
        director: m.director,
        cast: m.cast,
      },
    });
    dbMovies.push(dbMovie);
  }

  console.log("💬 Creating threads and replies...");
  for (let i = 0; i < dbMovies.length; i++) {
    const movie = dbMovies[i];
    const tmdbMovie = selectedMovies[i];
    const author = pickRandom(users);
    const template = THREAD_TEMPLATES[i % THREAD_TEMPLATES.length];
    const threadTitle = template(tmdbMovie.title);
    const createdAt = daysAgo(randomBetween(1, 30));

    // 1–2 threads per movie (first 10 get 2 threads)
    const threadCount = i < 10 ? 2 : 1;

    for (let t = 0; t < threadCount; t++) {
      const threadAuthor = t === 0 ? author : pickRandom(users);
      const altTemplate = THREAD_TEMPLATES[(i + t + 3) % THREAD_TEMPLATES.length];
      const title = t === 0 ? threadTitle : altTemplate(tmdbMovie.title);
      const replyCount = randomBetween(4, 15);

      // Space out last activity so Popular page has some content
      const lastActivityAt =
        i < 3 ? new Date(Date.now() - randomBetween(1, 30) * 60 * 1000) : daysAgo(randomBetween(1, 14));

      const thread = await prisma.thread.create({
        data: {
          title,
          authorId: threadAuthor.id,
          movieId: movie.id,
          createdAt,
          lastActivityAt,
        },
      });

      // Create replies
      for (let r = 0; r < replyCount; r++) {
        const replyAuthor = pickRandom(users);
        const replyDate = new Date(createdAt.getTime() + (r + 1) * randomBetween(30, 120) * 60 * 1000);
        await prisma.comment.create({
          data: {
            body: pickRandom(REPLIES),
            authorId: replyAuthor.id,
            threadId: thread.id,
            createdAt: replyDate,
          },
        });
      }

      // Some users favorite the thread
      const favCount = randomBetween(1, 4);
      const shuffled = [...users].sort(() => Math.random() - 0.5).slice(0, favCount);
      for (const u of shuffled) {
        await prisma.favorite.create({
          data: { userId: u.id, threadId: thread.id },
        }).catch(() => {}); // ignore duplicates
      }
    }

    process.stdout.write(`  ${i + 1}/${dbMovies.length} movies done\r`);
  }

  console.log("\n✅ Done! Database seeded.");
  console.log("\nTest accounts (password: password123):");
  for (const u of USERS) {
    console.log(`  ${u.username} — ${u.email}`);
  }
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());
