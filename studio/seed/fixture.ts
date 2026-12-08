/**
 * Sample content for local development: the three home-page courses.
 * Instructors are fictional. Video URLs are intentionally blank and durations
 * are placeholders: replace both when real lesson videos exist.
 */

export type ResourceFixture = {
  type: 'pdf' | 'article' | 'documentation' | 'repository' | 'video' | 'link'
  title: string
  description: string
  url: string
}

/** Notes as [style, text] pairs. Backticks in text become inline `code` marks. */
export type NoteFixture = ['h2' | 'h3' | 'normal', string]

export type LessonFixture = {
  title: string
  slug: string
  durationSeconds: number
  isFreePreview?: boolean
  keyPoints: string[]
  notes: NoteFixture[]
  proTip: string
  resources: ResourceFixture[]
}

export type CourseFixture = {
  title: string
  slug: string
  summary: string
  /** File in the web app's `public/courses/`. */
  iconFile: string
  iconAlt: string
  level: 'beginner' | 'intermediate' | 'advanced'
  price: number
  isPopular: boolean
  instructor: string
  category: string
  learningOutcomes: {icon: string; title: string; description: string}[]
  modules: {title: string; summary: string; lessons: LessonFixture[]}[]
}

export const categories = [
  {
    title: 'Web Development',
    slug: 'web-development',
    description: 'Frameworks and techniques for building modern web applications.',
  },
  {
    title: 'DevOps',
    slug: 'devops',
    description: 'Tools and practices for building, shipping and running software.',
  },
  {
    title: 'Programming Languages',
    slug: 'programming-languages',
    description: 'Deep dives into languages and their type systems.',
  },
]

export const instructors = [
  {
    name: 'Maya Chen',
    slug: 'maya-chen',
    expertise: 'Senior frontend engineer · Next.js & TypeScript',
    bio: 'Maya has spent a decade building web applications, most recently leading a frontend platform team. She teaches the patterns she uses every day to ship fast, accessible apps.',
  },
  {
    name: 'Daniel Okafor',
    slug: 'daniel-okafor',
    expertise: 'Platform engineer · Docker & CI/CD',
    bio: 'Daniel builds the infrastructure that product teams deploy on, from container images to delivery pipelines. He focuses on practical workflows you can use on your next project.',
  },
]

const NEXT_DOCS = 'https://nextjs.org/docs/app'
const DOCKER_DOCS = 'https://docs.docker.com'
const TS_DOCS = 'https://www.typescriptlang.org'

export const courses: CourseFixture[] = [
  {
    title: 'Next.js for Production',
    slug: 'nextjs-for-production',
    summary: 'Build scalable, high-performance web applications with Next.js.',
    iconFile: 'nextjs.svg',
    iconAlt: 'Next.js logo',
    level: 'intermediate',
    price: 49,
    isPopular: true,
    instructor: 'maya-chen',
    category: 'web-development',
    learningOutcomes: [
      {
        icon: 'layout',
        title: 'Structure apps with the App Router',
        description: 'Organize routes, layouts and pages so shared UI stays in place between navigations.',
      },
      {
        icon: 'chart',
        title: 'Fetch and cache data on the server',
        description: 'Choose between cached and dynamic data, and refresh it when content changes.',
      },
      {
        icon: 'target',
        title: 'Ship to production with confidence',
        description: 'Manage configuration and secrets, and deploy against a production checklist.',
      },
    ],
    modules: [
      {
        title: 'App Router Fundamentals',
        summary:
          'How the App Router maps folders to routes, and how Server and Client Components split work between the server and the browser.',
        lessons: [
          {
            title: 'Routing and Layouts',
            slug: 'routing-and-layouts',
            durationSeconds: 642,
            isFreePreview: true,
            keyPoints: [
              'Map folders and page files to URL routes',
              'Share UI across routes with nested layouts',
              'Navigate between routes with the Link component',
            ],
            notes: [
              ['h2', 'Folders are routes'],
              [
                'normal',
                "In the App Router, each folder inside `app` is a route segment, and a `page.tsx` file makes that segment publicly accessible. Dynamic segments use square brackets, such as `[slug]`, and their values arrive in the page's `params` prop.",
              ],
              ['h2', 'Layouts persist'],
              [
                'normal',
                "A `layout.tsx` wraps every page below it. Layouts keep their state and don't re-render when you navigate between their child pages, which makes them the right place for headers, sidebars and providers.",
              ],
            ],
            proTip:
              'Use route groups, folders wrapped in parentheses like (site), to share a layout between routes without adding a segment to the URL.',
            resources: [
              {
                type: 'documentation',
                title: 'Layouts and Pages',
                description: 'The official guide to routes, pages and layouts in the App Router.',
                url: `${NEXT_DOCS}/getting-started/layouts-and-pages`,
              },
            ],
          },
          {
            title: 'Server and Client Components',
            slug: 'server-and-client-components',
            durationSeconds: 815,
            keyPoints: [
              'Decide what renders on the server and what runs in the browser',
              "Add interactivity with the 'use client' directive",
              'Keep secrets and data access out of client bundles',
            ],
            notes: [
              ['h2', 'Server by default'],
              [
                'normal',
                'Components in the App Router are Server Components unless marked otherwise. They can read data and secrets directly and send only rendered output to the browser, so they add nothing to the client bundle.',
              ],
              ['h2', 'Opting into the client'],
              [
                'normal',
                "Add `'use client'` at the top of a file when a component needs state, effects, event handlers or browser APIs. Everything that file imports becomes part of the client bundle, so keep the boundary as low in the tree as you can.",
              ],
            ],
            proTip:
              'Import server-only in modules that use secrets. The build then fails if a Client Component ever imports them.',
            resources: [
              {
                type: 'documentation',
                title: 'Server and Client Components',
                description: 'When to use each kind of component, and how they compose.',
                url: `${NEXT_DOCS}/getting-started/server-and-client-components`,
              },
            ],
          },
        ],
      },
      {
        title: 'Data Fetching and Caching',
        summary:
          'Fetch data in Server Components, cache the results, and keep cached pages fresh when content changes.',
        lessons: [
          {
            title: 'Data Fetching in Server Components',
            slug: 'data-fetching-in-server-components',
            durationSeconds: 765,
            keyPoints: [
              'Fetch data with async Server Components',
              'Run independent requests in parallel',
              'Stream slow data with Suspense',
            ],
            notes: [
              ['h2', 'Async components'],
              [
                'normal',
                'Server Components can be `async`, so you can `await` a database query or an API call right where the data is used. The request runs on the server and never exposes credentials to the browser.',
              ],
              ['h2', 'Parallel and streamed'],
              [
                'normal',
                "Start independent requests together with `Promise.all` instead of awaiting them one after another. Wrap slower parts of the page in `<Suspense>` so the rest of the page renders first and the slow part streams in when it's ready.",
              ],
            ],
            proTip:
              "Create promises before you await them. Awaiting each request in turn creates a waterfall that adds up every request's latency.",
            resources: [
              {
                type: 'documentation',
                title: 'Fetching Data',
                description: 'Fetch data in Server Components and stream it with Suspense.',
                url: `${NEXT_DOCS}/getting-started/fetching-data`,
              },
            ],
          },
          {
            title: 'Caching and Revalidation',
            slug: 'caching-and-revalidation',
            durationSeconds: 912,
            keyPoints: [
              "Cache data and components with the 'use cache' directive",
              'Control how long entries live with cacheLife',
              'Refresh changed data on demand with cache tags',
            ],
            notes: [
              ['h2', 'Opting into the cache'],
              [
                'normal',
                "With Cache Components enabled, mark a function or component with `'use cache'` to cache its result. Its arguments become part of the cache key, so different inputs get separate entries.",
              ],
              ['h2', 'Keeping content fresh'],
              [
                'normal',
                "Set how long an entry lives with `cacheLife`, using a profile such as `'hours'`. Label entries with `cacheTag`, then call `revalidateTag` from a Server Action or Route Handler to refresh exactly the data that changed.",
              ],
            ],
            proTip:
              'Tag cached data by the content it depends on, such as a document type or id, so a single change refreshes every page that shows it.',
            resources: [
              {
                type: 'documentation',
                title: 'Caching',
                description: 'How caching works with Cache Components.',
                url: `${NEXT_DOCS}/getting-started/caching`,
              },
              {
                type: 'documentation',
                title: 'Revalidating',
                description: 'Refresh cached data by time or on demand.',
                url: `${NEXT_DOCS}/getting-started/revalidating`,
              },
            ],
          },
        ],
      },
      {
        title: 'Deploying to Production',
        summary: 'Prepare a Next.js app for production: configuration, secrets and the deploy itself.',
        lessons: [
          {
            title: 'Environment Variables and Secrets',
            slug: 'environment-variables-and-secrets',
            durationSeconds: 586,
            keyPoints: [
              'Load configuration from .env files',
              'Expose only safe values with the NEXT_PUBLIC_ prefix',
              'Keep secrets on the server',
            ],
            notes: [
              ['h2', 'Loading .env files'],
              [
                'normal',
                'Next.js loads variables from `.env` files into `process.env` on the server. Commit a `.env.example` with empty values as the canonical list, and keep real values out of version control.',
              ],
              ['h2', 'Public versus private'],
              [
                'normal',
                'Only variables prefixed with `NEXT_PUBLIC_` are inlined into the browser bundle, at build time. Anything without the prefix stays on the server, which is where API keys and tokens belong.',
              ],
            ],
            proTip:
              'Public variables are inlined at build time, so changing one requires a rebuild, not just a restart.',
            resources: [
              {
                type: 'documentation',
                title: 'Environment Variables',
                description: 'Load, expose and test environment variables in Next.js.',
                url: `${NEXT_DOCS}/guides/environment-variables`,
              },
            ],
          },
          {
            title: 'Deploying and Monitoring',
            slug: 'deploying-and-monitoring',
            durationSeconds: 734,
            keyPoints: [
              'Build and run a production server',
              'Choose between a Node.js server, Docker and static export',
              'Check your app against the production checklist',
            ],
            notes: [
              ['h2', 'Build once, run anywhere'],
              [
                'normal',
                '`next build` produces an optimized production build, and `next start` serves it with a Node.js server. The same build can run in a Docker container or on any platform that supports Next.js.',
              ],
              ['h2', 'Before you launch'],
              [
                'normal',
                "Review the production checklist: caching, error pages, metadata and performance. Measure Core Web Vitals in production, since that's where real users and devices show up.",
              ],
            ],
            proTip:
              'Run next build in CI on every pull request. Type errors and prerender failures surface there, long before a deploy.',
            resources: [
              {
                type: 'documentation',
                title: 'Deploying',
                description: 'Deployment options for a Next.js app.',
                url: `${NEXT_DOCS}/getting-started/deploying`,
              },
              {
                type: 'documentation',
                title: 'Production Checklist',
                description: 'Optimizations to review before going to production.',
                url: `${NEXT_DOCS}/guides/production-checklist`,
              },
            ],
          },
        ],
      },
    ],
  },
  {
    title: 'Docker Essentials',
    slug: 'docker-essentials',
    summary: 'Containerize applications and streamline your development workflow.',
    iconFile: 'docker.svg',
    iconAlt: 'Docker logo',
    level: 'beginner',
    price: 29,
    isPopular: false,
    instructor: 'daniel-okafor',
    category: 'devops',
    learningOutcomes: [
      {
        icon: 'play',
        title: 'Run applications in containers',
        description: 'Start, stop and inspect containers, and see how they differ from virtual machines.',
      },
      {
        icon: 'file',
        title: 'Write efficient Dockerfiles',
        description: 'Build small, cache-friendly images with layers and multi-stage builds.',
      },
      {
        icon: 'layout',
        title: 'Compose multi-container apps',
        description: 'Run an app with its database and services using Docker Compose.',
      },
    ],
    modules: [
      {
        title: 'Containers 101',
        summary: 'What containers are, how they relate to images, and how image layers work.',
        lessons: [
          {
            title: 'What Is a Container',
            slug: 'what-is-a-container',
            durationSeconds: 528,
            isFreePreview: true,
            keyPoints: [
              'Explain what a container isolates',
              'Compare containers with virtual machines',
              'Run your first container with docker run',
            ],
            notes: [
              ['h2', 'Isolated processes'],
              [
                'normal',
                "A container is a process running in isolation, with its own filesystem, network and process tree, but sharing the host's kernel. That lets it start in seconds and use far less memory than a virtual machine.",
              ],
              ['h2', 'Your first container'],
              [
                'normal',
                "`docker run` creates and starts a container from an image. Add `-d` to run it in the background and `-p 8080:80` to publish a container port on the host, then use `docker ps` to see what's running.",
              ],
            ],
            proTip:
              "Add --rm to docker run for short-lived containers. Docker removes them when they exit, so they don't pile up.",
            resources: [
              {
                type: 'documentation',
                title: 'What is a container?',
                description: "Docker's introduction to containers.",
                url: `${DOCKER_DOCS}/get-started/docker-concepts/the-basics/what-is-a-container/`,
              },
            ],
          },
          {
            title: 'Images and Layers',
            slug: 'images-and-layers',
            durationSeconds: 694,
            keyPoints: [
              'Describe how images are built from layers',
              'Reuse cached layers to speed up builds',
              'Tag and inspect images',
            ],
            notes: [
              ['h2', 'Read-only layers'],
              [
                'normal',
                'An image is a stack of read-only layers, each recording the filesystem changes of one build step. A container adds a thin writable layer on top, so many containers can share the same image.',
              ],
              ['h2', 'Layer caching'],
              [
                'normal',
                "When you rebuild, Docker reuses every layer whose instruction and inputs haven't changed. Once one layer changes, every layer after it is rebuilt, so the order of your build steps matters.",
              ],
            ],
            proTip:
              "Run docker image history on an image to see each layer and its size. It's the fastest way to find what bloats an image.",
            resources: [
              {
                type: 'documentation',
                title: 'Understanding image layers',
                description: 'How layers make up an image and how they are reused.',
                url: `${DOCKER_DOCS}/get-started/docker-concepts/building-images/understanding-image-layers/`,
              },
            ],
          },
        ],
      },
      {
        title: 'Building Images',
        summary: 'Write Dockerfiles that build small, fast, cache-friendly images.',
        lessons: [
          {
            title: 'Writing a Dockerfile',
            slug: 'writing-a-dockerfile',
            durationSeconds: 846,
            keyPoints: [
              'Write a Dockerfile with FROM, COPY, RUN and CMD',
              'Order instructions to make the most of the build cache',
              'Exclude files from the build context with .dockerignore',
            ],
            notes: [
              ['h2', 'Instructions'],
              [
                'normal',
                'A Dockerfile starts from a base image with `FROM`, copies files in with `COPY`, runs build commands with `RUN`, and sets the default command with `CMD`. Each instruction produces a layer.',
              ],
              ['h2', 'Cache-friendly order'],
              [
                'normal',
                'Copy dependency manifests and install dependencies before copying the rest of your source. Code changes then reuse the cached dependency layer instead of reinstalling everything.',
              ],
            ],
            proTip:
              'Add a .dockerignore that excludes node_modules, build output and .env files. Smaller contexts build faster and never leak secrets into images.',
            resources: [
              {
                type: 'documentation',
                title: 'Dockerfile reference',
                description: 'Every Dockerfile instruction and its options.',
                url: `${DOCKER_DOCS}/reference/dockerfile/`,
              },
            ],
          },
          {
            title: 'Multi-stage Builds',
            slug: 'multi-stage-builds',
            durationSeconds: 721,
            keyPoints: [
              'Separate build and runtime stages',
              'Copy only build output into the final image',
              'Shrink production images',
            ],
            notes: [
              ['h2', 'Build stage, runtime stage'],
              [
                'normal',
                'A multi-stage Dockerfile has several `FROM` instructions. Earlier stages install compilers and dev dependencies and build the app, and the final stage starts from a slim base image.',
              ],
              ['h2', 'Copy what you need'],
              [
                'normal',
                '`COPY --from=build` copies only the build output into the final stage. Build tools and source files stay behind, which makes the production image smaller and leaves less to patch.',
              ],
            ],
            proTip:
              'Name your stages, as in FROM node:22 AS build, and target one with docker build --target build to debug it.',
            resources: [
              {
                type: 'documentation',
                title: 'Multi-stage builds',
                description: 'Use multiple stages to keep final images small.',
                url: `${DOCKER_DOCS}/build/building/multi-stage/`,
              },
            ],
          },
        ],
      },
      {
        title: 'Multi-container Apps',
        summary: 'Run an app together with its services, and keep data across container restarts.',
        lessons: [
          {
            title: 'Docker Compose Basics',
            slug: 'docker-compose-basics',
            durationSeconds: 803,
            keyPoints: [
              'Describe services in a compose.yaml file',
              'Start and stop the whole stack with one command',
              'Connect services by name',
            ],
            notes: [
              ['h2', 'One file for the stack'],
              [
                'normal',
                'Docker Compose describes each service of an app, such as a web server and a database, in a `compose.yaml` file. `docker compose up` starts them all, and `docker compose down` stops and removes them.',
              ],
              ['h2', 'Service discovery'],
              [
                'normal',
                'Compose puts services on a shared network, where each one is reachable by its service name. Your app can connect to a database at host `db` without knowing any IP addresses.',
              ],
            ],
            proTip:
              'Use docker compose logs -f followed by a service name to follow one service instead of the whole stack.',
            resources: [
              {
                type: 'documentation',
                title: 'Docker Compose',
                description: 'Define and run multi-container applications.',
                url: `${DOCKER_DOCS}/compose/`,
              },
            ],
          },
          {
            title: 'Volumes and Networking',
            slug: 'volumes-and-networking',
            durationSeconds: 768,
            keyPoints: [
              'Persist data with named volumes',
              'Mount source code with bind mounts during development',
              'Isolate services on user-defined networks',
            ],
            notes: [
              ['h2', 'Keeping data'],
              [
                'normal',
                "A container's writable layer disappears with the container. Named volumes are managed by Docker and outlive containers, which makes them the place for database files.",
              ],
              ['h2', 'Bind mounts and networks'],
              [
                'normal',
                'Bind mounts map a host directory into a container, which is handy for live-reloading source code in development. User-defined networks let containers reach each other by name while staying isolated from other containers.',
              ],
            ],
            proTip:
              'Run docker volume ls now and then. Unused volumes keep taking disk space after their containers are gone.',
            resources: [
              {
                type: 'documentation',
                title: 'Volumes',
                description: 'Persist container data with volumes.',
                url: `${DOCKER_DOCS}/engine/storage/volumes/`,
              },
              {
                type: 'documentation',
                title: 'Networking overview',
                description: 'How containers communicate with each other and the host.',
                url: `${DOCKER_DOCS}/engine/network/`,
              },
            ],
          },
        ],
      },
    ],
  },
  {
    title: 'TypeScript Deep Dive',
    slug: 'typescript-deep-dive',
    summary: 'Go beyond the basics and write safer, more expressive code.',
    iconFile: 'typescript.svg',
    iconAlt: 'TypeScript logo',
    level: 'intermediate',
    price: 39,
    isPopular: false,
    instructor: 'maya-chen',
    category: 'programming-languages',
    learningOutcomes: [
      {
        icon: 'target',
        title: 'Reason about the type system',
        description: 'Understand structural typing and how TypeScript narrows types as your code runs.',
      },
      {
        icon: 'layout',
        title: 'Write reusable generic code',
        description: 'Build flexible functions and types with generics, conditional and mapped types.',
      },
      {
        icon: 'lock',
        title: 'Harden real projects',
        description: 'Configure strict mode and type the libraries your code depends on.',
      },
    ],
    modules: [
      {
        title: 'Type System Foundations',
        summary:
          'How TypeScript decides whether types are compatible, and how it narrows them as your code runs.',
        lessons: [
          {
            title: 'Structural Typing',
            slug: 'structural-typing',
            durationSeconds: 612,
            isFreePreview: true,
            keyPoints: [
              'Explain how structural typing compares types',
              'Predict when excess property checks apply',
              'Model data with interfaces and type aliases',
            ],
            notes: [
              ['h2', 'Shape over name'],
              [
                'normal',
                'TypeScript compares types by their structure, not their names. A value is assignable to a type when it has at least the properties that type requires, whatever it was declared as.',
              ],
              ['h2', 'Excess property checks'],
              [
                'normal',
                "Object literals get an extra check: passing a literal with properties the target type doesn't declare is an error. This catches typos, but it applies only to fresh literals, not to variables you pass along.",
              ],
            ],
            proTip:
              'When two types share a shape but must not mix, such as user ids and order ids, add a brand property to make them distinct.',
            resources: [
              {
                type: 'documentation',
                title: 'Type Compatibility',
                description: 'How TypeScript decides whether one type is assignable to another.',
                url: `${TS_DOCS}/docs/handbook/type-compatibility.html`,
              },
            ],
          },
          {
            title: 'Narrowing and Type Guards',
            slug: 'narrowing-and-type-guards',
            durationSeconds: 744,
            keyPoints: [
              'Narrow union types with typeof, in and equality checks',
              'Model states with discriminated unions',
              'Write custom type guards',
            ],
            notes: [
              ['h2', 'Control flow analysis'],
              [
                'normal',
                'TypeScript follows your `if` statements, `switch` cases and early returns to narrow a union to the types still possible at each point. Checks such as `typeof`, `in` and `instanceof` all narrow.',
              ],
              ['h2', 'Discriminated unions'],
              [
                'normal',
                'Give each member of a union a shared literal property, such as `status`, and switching on it narrows to exactly one member. Assigning the leftover value to `never` in the default case makes the compiler flag any state you forgot to handle.',
              ],
            ],
            proTip:
              'Prefer discriminated unions over optional fields for states like loading, success and error. Impossible combinations become impossible to write.',
            resources: [
              {
                type: 'documentation',
                title: 'Narrowing',
                description: 'Every way TypeScript narrows a type through control flow.',
                url: `${TS_DOCS}/docs/handbook/2/narrowing.html`,
              },
            ],
          },
        ],
      },
      {
        title: 'Generics',
        summary: 'Write functions and types that work across many types without giving up safety.',
        lessons: [
          {
            title: 'Generic Functions and Constraints',
            slug: 'generic-functions-and-constraints',
            durationSeconds: 798,
            keyPoints: [
              'Write generic functions that preserve their input types',
              'Restrict type parameters with extends',
              'Let TypeScript infer type arguments',
            ],
            notes: [
              ['h2', 'Type parameters'],
              [
                'normal',
                'A generic function declares a type parameter, such as `<T>`, and uses it to link its inputs and output. Callers rarely pass `T` explicitly, because TypeScript infers it from the arguments.',
              ],
              ['h2', 'Constraints'],
              [
                'normal',
                'Add `extends` to require a minimum shape, as in `<T extends { id: string }>`. Inside the function you can then use `id`, while callers still get back their full, specific type.',
              ],
            ],
            proTip:
              "If a type parameter appears only once in a signature, you probably don't need it. Use the constraint type directly.",
            resources: [
              {
                type: 'documentation',
                title: 'Generics',
                description: 'The handbook chapter on generic functions, types and constraints.',
                url: `${TS_DOCS}/docs/handbook/2/generics.html`,
              },
            ],
          },
          {
            title: 'Conditional and Mapped Types',
            slug: 'conditional-and-mapped-types',
            durationSeconds: 881,
            keyPoints: [
              'Choose types with conditional types',
              'Extract types with infer',
              'Transform object types with mapped types',
            ],
            notes: [
              ['h2', 'Conditional types'],
              [
                'normal',
                'A conditional type, `A extends B ? X : Y`, picks a type based on a relationship. With `infer`, it can extract part of a type, which is how utilities such as `ReturnType` work.',
              ],
              ['h2', 'Mapped types'],
              [
                'normal',
                'A mapped type iterates over the keys of another type with `[K in keyof T]` to build a new one. Built-in utilities like `Partial`, `Readonly` and `Record` are all mapped types.',
              ],
            ],
            proTip:
              "Hover over a complex type in your editor to see what it resolves to. It's the quickest way to debug a conditional type.",
            resources: [
              {
                type: 'documentation',
                title: 'Conditional Types',
                description: 'Pick types based on relationships between types.',
                url: `${TS_DOCS}/docs/handbook/2/conditional-types.html`,
              },
              {
                type: 'documentation',
                title: 'Mapped Types',
                description: 'Build new object types from the keys of existing ones.',
                url: `${TS_DOCS}/docs/handbook/2/mapped-types.html`,
              },
            ],
          },
        ],
      },
      {
        title: 'TypeScript in Practice',
        summary: "Configure TypeScript for real projects and work safely with code you didn't write.",
        lessons: [
          {
            title: 'Strict Mode and tsconfig',
            slug: 'strict-mode-and-tsconfig',
            durationSeconds: 655,
            keyPoints: [
              'Turn on strict mode and know what it enables',
              'Catch unchecked index access',
              'Adopt strictness gradually in an existing codebase',
            ],
            notes: [
              ['h2', 'What strict enables'],
              [
                'normal',
                'The `strict` option turns on a family of checks, including `strictNullChecks` and `noImplicitAny`. Together they make `null`, `undefined` and untyped values visible to the compiler instead of failing at runtime.',
              ],
              ['h2', 'Going further'],
              [
                'normal',
                'Options outside the strict family, such as `noUncheckedIndexedAccess`, add `undefined` to indexed reads like `array[i]`. In an existing codebase, enable checks one at a time and fix errors as you go.',
              ],
            ],
            proTip:
              'Start new projects with strict mode on. Turning it on later means fixing every error it finds at once.',
            resources: [
              {
                type: 'documentation',
                title: 'TSConfig: strict',
                description: 'What the strict flag enables.',
                url: `${TS_DOCS}/tsconfig/#strict`,
              },
            ],
          },
          {
            title: 'Typing Third-Party Libraries',
            slug: 'typing-third-party-libraries',
            durationSeconds: 707,
            keyPoints: [
              'Install community types from DefinitelyTyped',
              'Write a declaration file for an untyped module',
              "Extend a library's types with module augmentation",
            ],
            notes: [
              ['h2', 'Where types come from'],
              [
                'normal',
                "Many packages ship their own types. For those that don't, community types are often published under `@types`, such as `@types/node`, and TypeScript picks them up once installed.",
              ],
              ['h2', 'Filling the gaps'],
              [
                'normal',
                "For a module with no types at all, a `.d.ts` file with `declare module` describes its exports. To add fields to an existing library's types, use module augmentation instead of editing files in `node_modules`.",
              ],
            ],
            proTip:
              'Before writing your own declarations, check whether a newer version of the package ships types. Many libraries have added them over time.',
            resources: [
              {
                type: 'documentation',
                title: 'Declaration Files',
                description: 'How to read and write .d.ts files.',
                url: `${TS_DOCS}/docs/handbook/declaration-files/introduction.html`,
              },
            ],
          },
        ],
      },
    ],
  },
]
