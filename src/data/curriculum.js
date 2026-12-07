// Curriculum: modules in recommended order.
// `added: true` = prerequisite topic that was NOT in the original list but is needed.
export const PHASES = [
  { id: "foundation", name: "Foundations", color: "#e8772e" },
  { id: "data", name: "Data & Web", color: "#d4a72c" },
  { id: "spring", name: "Spring Core", color: "#8aab5f" },
  { id: "boot", name: "Spring Boot", color: "#6f9bb0" },
  { id: "adv", name: "Advanced Spring", color: "#b06f5b" },
  { id: "ops", name: "DevOps & Cloud", color: "#a39a8c" },
  { id: "ai", name: "AI with Java", color: "#d8ccb8" },
];

export const MODULES = [
  {
    id: "git", name: "Git", phase: "foundation", prereqs: [], known: true,
    tip: "You already know Git — use it from day one: push every project to GitHub.",
    subtopics: ["init / add / commit / push", "Branching & merging", "Pull requests", "Resolving conflicts"],
    project: "Create a GitHub repo 'java-journey' where every project from this tracker lives."
  },
  {
    id: "core", name: "Core Java", phase: "foundation", prereqs: [],
    tip: "The most important module. Do not rush it — every later module assumes this.",
    subtopics: [
      "JDK, JRE, JVM & setup", "Variables, data types & operators", "Control flow & loops",
      "Arrays & Strings (StringBuilder)", "Classes, objects & constructors",
      "Inheritance & polymorphism", "Abstraction & interfaces", "Encapsulation, static & final",
      "Exception handling (checked/unchecked, custom)", "Collections: List, Set, Map, Queue",
      "equals(), hashCode() & Comparable/Comparator", "Generics",
      "Java 8+: lambdas & functional interfaces", "Streams API", "Optional & Date/Time API",
      "Multithreading & concurrency basics", "File I/O & serialization", "Records, var, switch expressions"
    ],
    project: "Console Library Management System (OOP + Collections + Streams + exceptions)."
  },
  {
    id: "dsa", name: "DSA (daily, ongoing)", phase: "foundation", prereqs: ["core"], softPrereq: true,
    tip: "Start once Core Java covers arrays, strings and collections. ~1 hr/day, in parallel with everything else.",
    subtopics: [
      "Time & space complexity (Big-O)", "Arrays & two pointers", "Sliding window", "Strings & hashing",
      "Recursion & backtracking", "Sorting & binary search", "Linked lists", "Stacks & queues",
      "Trees & BST", "Heaps / priority queue", "Graphs: BFS & DFS", "Dynamic programming"
    ],
    project: "Solve 150 curated problems (e.g. NeetCode 150) and keep solutions in a GitHub repo."
  },
  {
    id: "sql", name: "SQL & Databases", phase: "data", prereqs: [], added: true,
    tip: "Not in your list, but required before JDBC/Hibernate. Use MySQL or PostgreSQL.",
    subtopics: [
      "Install MySQL/PostgreSQL", "DDL: CREATE, ALTER, DROP", "DML: INSERT, UPDATE, DELETE, SELECT",
      "WHERE, ORDER BY, GROUP BY, HAVING", "Joins (inner, left, right, self)", "Keys & constraints",
      "Subqueries", "Normalization (1NF–3NF)", "Indexes", "Transactions & ACID"
    ],
    project: "Design an e-commerce schema (users, products, orders) and write 20 real queries."
  },
  {
    id: "maven", name: "Maven", phase: "foundation", prereqs: ["core"],
    tip: "Short module. You'll use it in every project after this.",
    subtopics: [
      "What is a build tool & why Maven", "Install & project structure", "pom.xml basics",
      "Dependencies & scopes", "Build lifecycle & phases", "Plugins", "Multi-module projects"
    ],
    project: "Convert the Library System to Maven, add JUnit, and build an executable JAR."
  },
  {
    id: "jdbc", name: "JDBC", phase: "data", prereqs: ["core", "sql", "maven"],
    tip: "Make sure you can write joins and understand transactions in SQL first.",
    subtopics: [
      "JDBC architecture & drivers", "Connection & DriverManager", "Statement vs PreparedStatement",
      "ResultSet", "CRUD operations", "Transactions (commit/rollback)", "Batch processing",
      "Connection pooling (HikariCP)", "DAO pattern"
    ],
    project: "Student Management System backed by MySQL using the DAO pattern."
  },
  {
    id: "http", name: "HTTP & Web Basics", phase: "data", prereqs: [], added: true,
    tip: "Not in your list, but needed before Servlets and REST. Takes 2–3 days.",
    subtopics: [
      "Client–server model", "HTTP methods (GET/POST/PUT/PATCH/DELETE)", "Status codes",
      "Headers, cookies & sessions", "JSON format", "REST principles", "Using Postman"
    ],
    project: "Explore a public API with Postman and document 10 requests with responses."
  },
  {
    id: "adv", name: "Advanced Java (Servlets/JSP)", phase: "data", prereqs: ["core", "jdbc", "http"],
    tip: "This is how the web works underneath Spring — DispatcherServlet is a servlet.",
    subtopics: [
      "Tomcat setup", "Servlet lifecycle", "doGet / doPost", "Request & response objects",
      "Session management", "Filters & listeners", "JSP & JSTL", "MVC with Servlet + JSP"
    ],
    project: "Login + Todo web app using Servlets, JSP and JDBC."
  },
  {
    id: "hibernate", name: "Hibernate", phase: "data", prereqs: ["jdbc", "sql"],
    tip: "Know SQL joins and keys well — mappings are just joins in disguise.",
    subtopics: [
      "ORM concepts", "Hibernate configuration", "Entity annotations", "Session & SessionFactory",
      "CRUD with Hibernate", "One-to-One mapping", "One-to-Many / Many-to-One", "Many-to-Many",
      "Fetch types: lazy vs eager", "HQL", "Caching (1st & 2nd level)", "Entity lifecycle states"
    ],
    project: "Employee–Department management system using Hibernate mappings."
  },
  {
    id: "spring", name: "Spring", phase: "spring", prereqs: ["core", "maven"],
    tip: "Solid understanding of interfaces & polymorphism makes DI click instantly.",
    subtopics: [
      "Why Spring", "IoC & Dependency Injection", "ApplicationContext", "Beans & scopes",
      "XML configuration", "Constructor vs setter injection", "Autowiring", "Bean lifecycle"
    ],
    project: "Notification service with pluggable Email/SMS beans wired by Spring."
  },
  {
    id: "springx", name: "Exploring Spring Framework", phase: "spring", prereqs: ["spring"],
    tip: "Builds directly on IoC/DI — finish the Spring module first.",
    subtopics: [
      "Spring modules overview", "@Component & stereotype annotations", "@Autowired, @Qualifier, @Primary",
      "@Value & properties", "Profiles", "Application events"
    ],
    project: "Extend the notification service with profiles (dev/prod) and properties."
  },
  {
    id: "javaconfig", name: "Java-based Configuration", phase: "spring", prereqs: ["spring"],
    tip: "Spring Boot is built entirely on this style.",
    subtopics: ["@Configuration", "@Bean", "@ComponentScan", "@Import", "@PropertySource", "Mixing XML & Java config"],
    project: "Rebuild the notification service with zero XML."
  },
  {
    id: "webmvc", name: "Web MVC without Spring Boot", phase: "spring", prereqs: ["adv", "javaconfig"],
    tip: "Requires Servlets (Advanced Java) and Java config.",
    subtopics: [
      "DispatcherServlet", "WebApplicationInitializer", "Controllers & @RequestMapping",
      "Model & ViewResolver", "Form handling & validation", "Deploy WAR on Tomcat"
    ],
    project: "Product catalog web app with Spring MVC deployed on Tomcat."
  },
  {
    id: "boot", name: "Moving to Spring Boot", phase: "boot", prereqs: ["javaconfig", "maven"],
    tip: "Understand Java config first — auto-configuration is just pre-written @Configuration classes.",
    subtopics: [
      "Spring Initializr", "Starters", "Auto-configuration", "application.properties / yml",
      "DevTools", "Profiles in Boot", "Actuator basics", "Logging"
    ],
    project: "Port the notification service to Spring Boot."
  },
  {
    id: "springjdbc", name: "Spring JDBC", phase: "boot", prereqs: ["boot", "jdbc"],
    tip: "You should already know plain JDBC — JdbcTemplate removes the boilerplate.",
    subtopics: [
      "DataSource configuration", "JdbcTemplate", "RowMapper", "NamedParameterJdbcTemplate",
      "schema.sql / data.sql", "@Transactional"
    ],
    project: "Expense tracker backend using JdbcTemplate."
  },
  {
    id: "bootweb", name: "Spring Boot Web", phase: "boot", prereqs: ["boot", "webmvc"],
    tip: "Compare with Web MVC without Boot to see what Boot automates.",
    subtopics: [
      "Embedded Tomcat", "Controllers in Boot", "Thymeleaf / JSP views", "Static resources",
      "Form binding & validation", "Exception handling & error pages"
    ],
    project: "Expense tracker web UI with Thymeleaf."
  },
  {
    id: "buildproject", name: "Building a Project", phase: "boot", prereqs: ["bootweb", "springjdbc"],
    tip: "Focus on clean layered architecture — this becomes your template for every project.",
    subtopics: ["Layered architecture", "DTOs & mapping", "Service layer", "Validation", "Error handling", "Git workflow for projects"],
    project: "Job Portal web application (employers post jobs, users search)."
  },
  {
    id: "rest", name: "REST using Spring Boot", phase: "boot", prereqs: ["bootweb", "http"],
    tip: "Know HTTP methods, status codes and JSON first.",
    subtopics: [
      "@RestController", "GET / POST / PUT / DELETE", "@PathVariable, @RequestParam, @RequestBody",
      "ResponseEntity & status codes", "@ControllerAdvice global exceptions", "Bean validation",
      "CORS", "Swagger / OpenAPI docs"
    ],
    project: "REST API for the Job Portal, tested in Postman, documented with Swagger."
  },
  {
    id: "jpa", name: "Spring Data JPA", phase: "boot", prereqs: ["hibernate", "boot"],
    tip: "JPA is Hibernate underneath — finish Hibernate mappings first.",
    subtopics: [
      "JpaRepository", "Derived query methods", "@Query (JPQL & native)", "Pagination & sorting",
      "Entity relationships in JPA", "Auditing", "Projections", "Transactions"
    ],
    project: "Move the Job Portal persistence to Spring Data JPA with pagination."
  },
  {
    id: "mvcproject", name: "Project using Spring Boot MVC", phase: "boot", prereqs: ["rest", "jpa"],
    tip: "Portfolio project #1 — make it polished and deploy-ready.",
    subtopics: ["Full CRUD", "Search, filter & pagination", "Validation & error handling", "Frontend (Thymeleaf or React)", "README & screenshots"],
    project: "Full-stack Blog or E-commerce app (portfolio project #1)."
  },
  {
    id: "datarest", name: "Spring Data REST", phase: "boot", prereqs: ["jpa"],
    tip: "Quick module — exposes repositories as REST automatically.",
    subtopics: ["@RepositoryRestResource", "HAL format", "Customizing endpoints", "Projections & excerpts", "Event handlers"],
    project: "Instant REST API for a Bookstore using Spring Data REST."
  },
  {
    id: "testing", name: "Testing (JUnit 5 + Mockito)", phase: "adv", prereqs: ["boot"], added: true,
    tip: "Not in your list, but every interview expects it.",
    subtopics: ["JUnit 5 basics & assertions", "Mockito mocks & stubs", "@WebMvcTest", "@DataJpaTest", "@SpringBootTest", "Testcontainers"],
    project: "Write tests for the Job Portal with at least 70% coverage."
  },
  {
    id: "aop", name: "Spring AOP", phase: "adv", prereqs: ["spring"],
    tip: "Learn before Security — Spring Security relies on proxies/AOP.",
    subtopics: [
      "Aspect, advice, pointcut, join point", "@Before / @After / @AfterReturning", "@Around advice",
      "Pointcut expressions", "JDK vs CGLIB proxies", "Use cases: logging, timing, auditing"
    ],
    project: "Logging & performance-monitoring aspect for the Job Portal."
  },
  {
    id: "security", name: "Spring Security", phase: "adv", prereqs: ["rest", "aop", "adv"],
    tip: "Know Servlet filters (Advanced Java) — Security is a filter chain.",
    subtopics: [
      "Security architecture & filter chain", "In-memory authentication", "UserDetailsService with DB",
      "Password encoding (BCrypt)", "Role-based authorization", "Method security", "CSRF & CORS"
    ],
    project: "Add login, registration and roles (ADMIN/USER) to the Job Portal."
  },
  {
    id: "jwt", name: "JWT and OAuth2", phase: "adv", prereqs: ["security"],
    tip: "Requires Spring Security fundamentals.",
    subtopics: [
      "JWT structure", "Generate & validate tokens", "JWT authentication filter", "Refresh tokens",
      "OAuth2 concepts & flows", "Login with Google/GitHub", "Resource server"
    ],
    project: "Secure the Job Portal API with JWT + Google login."
  },
  {
    id: "docker", name: "Docker", phase: "ops", prereqs: ["boot"],
    tip: "You need a working Spring Boot app to containerize.",
    subtopics: [
      "Containers vs VMs", "Install Docker", "Images & containers", "Dockerfile for Spring Boot",
      "Volumes & networks", "docker-compose (app + DB)", "Push to Docker Hub"
    ],
    project: "Dockerize the Job Portal + MySQL with docker-compose."
  },
  {
    id: "micro", name: "Microservices", phase: "ops", prereqs: ["rest", "jwt", "docker"],
    tip: "Requires REST, Security and Docker. Portfolio project #2.",
    subtopics: [
      "Monolith vs microservices", "Service discovery (Eureka)", "API Gateway", "Feign / RestClient",
      "Config Server", "Resilience4j (circuit breaker)", "Distributed tracing", "Messaging (Kafka/RabbitMQ) intro"
    ],
    project: "E-commerce microservices: user, product, order services + gateway (portfolio #2)."
  },
  {
    id: "cloud", name: "Cloud Deployment", phase: "ops", prereqs: ["docker", "micro"],
    tip: "Deploy what you've built — recruiters love a live URL.",
    subtopics: ["Cloud basics", "AWS EC2", "AWS RDS", "AWS S3", "ECS / Elastic Beanstalk", "CI/CD with GitHub Actions", "Env vars & secrets"],
    project: "Deploy the Job Portal to AWS with a GitHub Actions pipeline."
  },
  {
    id: "springai", name: "Spring AI", phase: "ai", prereqs: ["rest", "boot"],
    tip: "Needs REST + Spring Boot. You're already using Groq here — same idea.",
    subtopics: [
      "LLM basics, tokens & prompts", "ChatClient", "Prompt templates", "Structured output",
      "Embeddings & vector stores", "RAG (retrieval augmented generation)", "Tool / function calling"
    ],
    project: "AI Study Assistant: chat over your own notes using RAG."
  },
  {
    id: "lc4j", name: "LangChain4j", phase: "ai", prereqs: ["springai"],
    tip: "Overlaps with Spring AI — go deep on one, learn the other's differences.",
    subtopics: ["AiServices", "Chat memory", "Tools", "RAG with LangChain4j", "Spring Boot integration"],
    project: "Interview-prep chatbot with memory and tools using LangChain4j."
  },
];

// Offline fallback MCQs (used when no Groq API key is set)
export const SAMPLE_MCQS = {
  core: [
    { question: "Which of these is NOT a primitive type in Java?", options: ["int", "boolean", "String", "char"], answer: 2, explanation: "String is a class (java.lang.String), not a primitive." },
    { question: "What is printed?", code: "String a = \"hi\";\nString b = new String(\"hi\");\nSystem.out.println(a == b);", options: ["true", "false", "Compile error", "Runtime exception"], answer: 1, explanation: "== compares references. new String() creates a new object, so the references differ." },
    { question: "Which collection does NOT allow duplicate elements?", options: ["ArrayList", "LinkedList", "HashSet", "Vector"], answer: 2, explanation: "Set implementations like HashSet store unique elements only." },
    { question: "If you override equals(), you should also override:", options: ["toString()", "hashCode()", "finalize()", "clone()"], answer: 1, explanation: "Equal objects must have equal hash codes, or hash-based collections break." },
    { question: "Which keyword prevents a method from being overridden?", options: ["static", "final", "private", "abstract"], answer: 1, explanation: "A final method cannot be overridden by subclasses." },
    { question: "What does this stream return?", code: "List.of(1,2,3,4).stream()\n  .filter(n -> n % 2 == 0)\n  .map(n -> n * n)\n  .toList();", options: ["[1, 9]", "[4, 16]", "[2, 4]", "[1, 4, 9, 16]"], answer: 1, explanation: "Even numbers 2 and 4 are squared → [4, 16]." },
    { question: "Which exception is a checked exception?", options: ["NullPointerException", "ArithmeticException", "IOException", "ArrayIndexOutOfBoundsException"], answer: 2, explanation: "IOException extends Exception (not RuntimeException), so it must be handled or declared." },
    { question: "An interface in Java 8+ can contain:", options: ["Only abstract methods", "default and static methods too", "Constructors", "Instance fields"], answer: 1, explanation: "Since Java 8, interfaces can have default and static methods." },
  ],
  sql: [
    { question: "Which clause filters groups after aggregation?", options: ["WHERE", "HAVING", "ORDER BY", "LIMIT"], answer: 1, explanation: "HAVING filters after GROUP BY; WHERE filters rows before grouping." },
    { question: "A LEFT JOIN returns:", options: ["Only matching rows", "All rows from the left table + matches from right", "All rows from both tables", "Only non-matching rows"], answer: 1, explanation: "Unmatched right-side columns are NULL." },
  ],
};
