import WorkGallery from "./components/WorkGallery.jsx";
import {
  Bot,
  Moon,
  Sun,
  Menu,
  X,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  Plus,
  Images,
  ZoomIn,
} from "lucide-react";
import StoryFolio from "./components/StoryFolio.jsx";
import { preview } from "./preview.js";
import React, { useEffect, useState } from "react";

import { CONTACT_ITEMS } from "./data.js";

const PUBLIC_GALLERY_IMAGES = [
  "09c798f57e8a429e988cacebedc57a89.webp",
  "15bf469b81b194accee93ce42325e31b.webp",
  "2b1084204179f408ae1968e8fd15f503.webp",
  "2f24e84235b9267984e589a5f7d404aa.webp",
  "336cc6bf7ae1a5d5d2a8a616100c2a26.webp",
  "3b950d20a12768f24680a157c8ed1b19.webp",
  "42918600de1666314880a521c9e1561f.webp",
  "543bdcab5056f5d574eda91a7bf1227d.webp",
  "625197a61b4477f20b0bf8a3c861082c.webp",
  "658541cd03d1db2b5797b84d071e9c5d.webp",
  "73d3c8eb86e88100e6c14cd7fd7db81f.webp",
  "7ca39a73413f9ef68e8cfc8456734344.webp",
  "8fc91b327ed5b05eecba82f95115da69.webp",
  "911fb62fbb641459ef5221f1c25ef020.webp",
  "9708f9cddd3205a689459eb322989907.webp",
  "b1847029881ca99d171d8b7c05955b86.webp",
  "c68f0ede9fba5185ec76840220fcdcb3.webp",
  "d9222e75b6f2a6f29f1ab58a1ad1ceb3.webp",
  "db01fbfbe1250568c2a94f4b667259ee.webp",
  "e06c5cdcc0a17a697a0cf8d4a3c8f5a4.webp",
  "ebe59a5f3cd89b10eb5b140896acfcac.webp",
  "feae6a1774d66d47b384b38a114f291d.webp",
].map((file, index) => ({
  src: index === 0 ? "/media/restored/classroom-large-bricks.webp?v=20261228" : `/${file.replace(/\.webp$/, ".jpg")}`,
  title:
    [
      "齿轮传动小车",
      "彩色乐高创意搭建",
      "双联小屋作品",
      "大型机械结构搭建",
      "乐高工程作品与学员",
      "绿色机械结构",
      "彩色树形齿轮作品",
      "机器人与学员作品",
      "多层建筑作品",
      "黄色轮组小车",
      "升降机械结构",
      "机械车辆搭建现场",
      "黑色轮式机器人",
      "机器人机械臂",
      "黄色工程车作品",
      "课堂作品展示",
      "平板控制机器人",
      "旋转游乐设施",
      "彩色塔式作品",
      "编程控制智能小屋",
      "学员专注调试作品",
      "机器人手臂细节",
    ][index] || `学员作品 ${index + 1}`,
}));

const EVIDENCE_GALLERY_ITEMS = PUBLIC_GALLERY_IMAGES.map((item, index) => ({
  image: item.src,
  title: item.title,
  number: String(index + 1).padStart(2, "0"),
}));

const FEATURED_GALLERY_ITEMS = [2, 6, 12, 17, 18, 21].map((index) => EVIDENCE_GALLERY_ITEMS[index]);

const FEATURE_COURSE_IMAGES = [
  {
    num: "01",
    title: "智能小屋作品",
    src: "/media/feature-course-house.webp",
    alt: "智能小屋特色课作品展示",
    featured: true,
  },
  {
    num: "02",
    title: "动手调试现场",
    src: "/media/feature-course-debug.webp",
    alt: "学生调试智能小屋项目",
  },
  {
    num: "03",
    title: "编程控制联动",
    src: "/media/feature-course-code.webp",
    alt: "编程控制智能小屋机械结构",
  },
];

const ROBOT_PROJECT_IMAGES = [
  {
    num: "01",
    title: "智能三轮车结构",
    src: "/media/robot-trike-portrait.webp",
    alt: "智能三轮车机器人结构展示",
  },
  {
    num: "02",
    title: "赛道任务验证",
    src: "/media/robot-trike-field.webp",
    alt: "智能三轮车机器人赛道任务测试",
  },
];

const FOCUS_COURSE_IMAGES = [
  {
    label: "大颗粒",
    src: "/media/focus/focus-large-bricks.webp",
    alt: "AI 生成的大颗粒积木创意小屋搭建场景",
  },
  {
    label: "小颗粒",
    src: "/media/focus/focus-small-bricks.webp",
    alt: "AI 生成的小颗粒机械机器人调试场景",
  },
  {
    label: "WeDo",
    src: "/media/focus/focus-wedo.webp",
    alt: "AI 生成的 WeDo 电子积木与传感器调试场景",
  },
  {
    label: "Scratch",
    src: "/media/focus/focus-scratch.webp",
    alt: "AI 生成的 Scratch 图形化编程与机器人互动场景",
  },
];

const STORY_GALLERY_IMAGES = [
  { src: "/yt-webp/微信图片_20260630132702_36_167.webp", label: "生日会 · 手提小灯笼" },
  { src: "/yt-webp/微信图片_20260630132702_37_167.webp", label: "生日会 · 分享蛋糕" },
  { src: "/yt-webp/微信图片_20260630132703_38_167.webp", label: "生日会 · 欢乐时刻" },
  { src: "/yt-webp/微信图片_20260630132704_39_167.webp", label: "生日会 · 活动现场" },
  { src: "/yt-webp/微信图片_20260630132705_40_167.webp", label: "生日会 · 亲子陪伴" },
  { src: "/yt-webp/微信图片_20260630132706_41_167.webp", label: "生日会 · 一起动手" },
  { src: "/yt-webp/微信图片_20260630132706_42_167.webp", label: "生日会 · 家庭合影" },
  { src: "/yt-webp/微信图片_20260630132708_44_167.webp", label: "生日会 · 开心合影" },
  { src: "/yt-webp/微信图片_20260630133306_46_167.webp", label: "生日会 · 创意搭建" },
  { src: "/yt-webp/微信图片_20260630133307_47_167.webp", label: "生日会 · 专注创作" },
  { src: "/yt-webp/微信图片_20260630133308_48_167.webp", label: "生日会 · 纸飞机挑战" },
  { src: "/yt-webp/微信图片_20260630133311_49_167.webp", label: "生日会 · 收获满满" },
  { src: "/yt-webp/微信图片_20260630133312_50_167.webp", label: "生日会 · 亲子共学" },
  { src: "/yt-webp/微信图片_20260630133313_51_167.webp", label: "生日会 · 集体留念" },
  { src: "/yt-webp/微信图片_20260630132707_43_167.webp", label: "生日会 · 欢乐共创" },
].map((item) => ({ ...item, src: encodeURI(item.src) }));

function QrModal({ src, label, onClose }) {
  const ref = React.useRef(null);
  useEffect(() => {
    ref.current.showModal();
  }, []);

  return (
    <dialog
      className="qr-modal-card"
      ref={ref}
      aria-label={label}
      onClose={onClose}
      onClick={(e) => {
        if (e.target === ref.current) ref.current.close();
      }}
    >
      <div>
        <button type="button" onClick={() => ref.current.close()} className="icon-button" aria-label="关闭">
          <X className="icon-small" />
        </button>
        <p className="section-kicker">{label}</p>
        <img src={src} alt={label} className="qr-modal-image" />
        <p className="muted-copy">长按或扫码查看</p>
      </div>
    </dialog>
  );
}

const COURSE_BLOCKS = [
  {
    id: "lego-building",
    tone: "pink",
    number: "01",
    accent: "#e278a0",
    english: "BUILD & MECHANISM",
    title: "乐高搭建",
    tagline: "从“搭出来”，到“动起来”",
    description:
      "从大颗粒建立空间感、手眼协调和表达兴趣，再进入小颗粒机械结构，认识齿轮、杠杆、轴、轮与稳定连接，让作品从静态造型走向可动装置。",
    image: "/media/courses/lego-building.webp",
    imageAlt: "AI 生成的乐高搭建课程视觉图：孩子用大颗粒和小颗粒搭建带齿轮、车轮的机械模型",
    path: [
      { title: "大颗粒启蒙", text: "认识形状、颜色与连接，完成有主题的创意搭建。" },
      { title: "小颗粒结构", text: "学习重心、支撑、加固、齿轮与传动。" },
      { title: "机械创作", text: "把结构和功能结合，完成可操作、可展示的作品。" },
    ],
    skills: ["空间想象", "动手实践", "结构思维", "问题解决"],
    output: "主题搭建作品、齿轮传动装置、可动机械模型。",
  },
  {
    id: "robot-programming",
    tone: "purple",
    number: "02",
    accent: "#9787ef",
    english: "ROBOT & CONTROL",
    title: "机器人编程",
    tagline: "让结构响应程序，让机器人完成任务",
    description:
      "把机械结构与电机、传感器、控制器连接起来，学习任务拆解、程序控制和反复调试。重点不是套模板，而是理解机器人为什么能感知、判断和行动。",
    image: "/media/courses/robot-programming.webp",
    imageAlt: "AI 生成的机器人编程课程视觉图：孩子调试带传感器、电机、控制盒和任务线路的轮式机器人",
    path: [
      { title: "结构搭建", text: "设计车身或机械臂，让动力能够稳定传递。" },
      { title: "电子控制", text: "认识电机、传感器、控制器与正确连线。" },
      { title: "编程调试", text: "用顺序、循环、条件控制动作，并围绕任务持续测试。" },
    ],
    skills: ["工程思维", "逻辑控制", "调试耐心", "团队协作"],
    output: "能完成指定任务的机器人、调试记录与任务展示。",
  },
  {
    id: "scratch-coding",
    tone: "orange",
    number: "03",
    accent: "#f0a065",
    english: "CODE & CREATE",
    title: "Scratch 编程",
    tagline: "把想法做成能玩、能讲、能修改的互动作品",
    description:
      "从角色、事件和指令开始，逐步掌握顺序、循环、条件、变量与克隆，完成动画、小游戏和互动故事。课程也会融入 AI 辅助构思与表达，但强调先独立思考，再使用工具。",
    image: "/media/courses/scratch-coding.webp",
    imageAlt: "AI 生成的 Scratch 编程课程视觉图：电脑显示彩色积木编程界面和太空猫互动游戏",
    path: [
      { title: "动画与故事", text: "认识角色、造型、声音、事件与指令。" },
      { title: "游戏逻辑", text: "掌握顺序、循环、条件、变量与计分。" },
      { title: "综合创作", text: "设计关卡和交互，测试、修改并讲清创作思路。" },
    ],
    skills: ["编程逻辑", "创意表达", "算法启蒙", "AI 协作"],
    output: "可以试玩的互动小游戏、动画故事与作品展示稿。",
  },
  {
    id: "ai-teaching",
    tone: "mint",
    number: "04",
    accent: "#79d9c5",
    english: "AI & CREATION",
    title: "AI 教学",
    tagline: "让 AI 成为教学提效与创作的工具",
    description:
      "从教师备课、项目复盘到学生 AI 创作，学习如何提问、判断、修改和表达。强调先思考再使用 AI，让技术真正服务于教学与作品，而不是替代思考。",
    image: "/media/courses/ai-teaching.webp",
    imageAlt: "AI 教学课程视觉图：教师与学生通过平板上的 AI 构思网络、图卡和手绘笔记共同探究",
    path: [
      { title: "AI 辅助备课", text: "用 AI 梳理课程框架、分层任务、课堂提问和反馈初稿。" },
      { title: "AI 辅助复盘", text: "把项目过程整理为成长记录、下一步建议与展示提纲。" },
      { title: "AI 素养创作", text: "练习提问、查证、构思、修改和表达，完成可展示的作品。" },
    ],
    skills: ["AI 提问", "信息判断", "教学提效", "创意表达"],
    output: "AI 辅助教学包、项目成长反馈、学生 AI 互动作品。",
  },
];

const links = [
  ["hero", "首页"],
  ["about", "关于我"],
  ["courses", "我的课程"],
  ["evidence", "课堂现场"],
  ["ai-practice", "AI 教学"],
  ["projects", "参与研发"],
];

function jump(id) {
  document.getElementById(id)?.scrollIntoView({
    behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
  });
}

export function Header() {
  const [open, setOpen] = useState(false);
  const [dark, setDark] = useState(() => {
    try {
      return ["dark", "night"].includes(localStorage.getItem("yt-theme"));
    } catch {
      return false;
    }
  });
  const [active, setActive] = useState("hero");
  const header = React.useRef(null);
  useEffect(() => {
    if (!open) return;
    const dismiss = (event) => {
      if (!header.current.contains(event.target)) setOpen(false);
    };
    document.addEventListener("pointerdown", dismiss);
    document.addEventListener("focusin", dismiss);
    return () => {
      document.removeEventListener("pointerdown", dismiss);
      document.removeEventListener("focusin", dismiss);
    };
  }, [open]);
  useEffect(() => {
    document.documentElement.dataset.theme = dark ? "night" : "day";
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", dark ? "#10233e" : "#ffffff");
  }, [dark]);
  useEffect(() => {
    const update = () => {
      const current = links.filter(
        ([id]) => document.getElementById(id)?.getBoundingClientRect().top <= innerHeight * 0.32,
      );
      setActive(current.at(-1)?.[0] || "hero");
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);
  const visit = (id) => {
    setOpen(false);
    jump(id);
  };
  return (
    <header
      className="topbar"
      ref={header}
      onKeyDown={(event) => {
        if (event.key === "Escape" && open) {
          setOpen(false);
          header.current.querySelector(".menu-toggle").focus();
        }
      }}
    >
      <div className="topinner">
        <button className="brand" onClick={() => visit("hero")}>
          <Bot size={38} strokeWidth={2.6} />
          杨陶老师
        </button>
        <nav id="menu" className={open ? "expanded" : ""} aria-label="页面导航">
          {links.map(([id, label]) => (
            <button key={id} aria-current={id === active ? "location" : undefined} onClick={() => visit(id)}>
              {label}
            </button>
          ))}
        </nav>
        <div className="tools">
          <button
            className="mode"
            aria-label={dark ? "切换浅色" : "切换深色"}
            onClick={() => {
              setDark(!dark);
              try {
                localStorage.setItem("yt-theme", dark ? "day" : "night");
              } catch {
                /* Theme still works without storage. */
              }
            }}
          >
            {dark ? <Sun /> : <Moon />}
          </button>
          <button className="primary" onClick={() => visit("contact")}>
            联系我
          </button>
          <button
            className="menu-toggle"
            aria-controls="menu"
            aria-expanded={open}
            aria-label="导航菜单"
            onClick={() => setOpen(!open)}
          >
            {open ? <X /> : <Menu />}
          </button>
        </div>
      </div>
    </header>
  );
}

function ZoomPhoto({ src, alt, children }) {
  const ref = React.useRef(null);
  const [opened, setOpened] = useState(false);
  return (
    <>
      <button
        className="zoom-photo"
        aria-label={"放大查看" + alt}
        onClick={() => {
          setOpened(true);
          ref.current.showModal();
        }}
      >
        <img src={src} srcSet={preview(src) + " 1x"} alt={alt} loading="lazy" decoding="async" />
        {children}
        <i>
          <Plus size={18} />
        </i>
      </button>
      <dialog
        className="photo-dialog"
        ref={ref}
        aria-label={alt}
        onClose={() => setOpened(false)}
        onClick={() => ref.current.close()}
      >
        {opened && <img src={src} alt={alt} />}
        <button aria-label="关闭大图">
          <X />
        </button>
      </dialog>
    </>
  );
}

const slides = [
  {
    src: "/media/yang-classroom.webp",
    lead: "你好，我是",
    title: "杨陶",
    text: (
      <>
        我带孩子搭积木、造机器人，
        <br />
        用编程把自己的想法变成作品。
      </>
    ),
    target: "courses",
    action: "探索课程",
  },
  {
    src: "/media/feature-course-house.webp",
    lead: "会思考的",
    title: "小屋",
    text: (
      <>
        让灯光随环境变化，
        <br />
        看孩子怎样用程序控制智能家居。
      </>
    ),
    target: "achievements",
    action: "看看作品",
  },
  {
    src: "/media/courses/scratch-coding.webp",
    lead: "用代码讲",
    title: "故事",
    text: (
      <>
        从一个角色的动作开始，
        <br />
        设计动画、游戏和互动故事。
      </>
    ),
    target: "courses",
    action: "了解课程",
    course: "scratch-coding",
  },
];

function HeroSection({ setChoice }) {
  const [index, select] = useState(0);
  const [playing, play] = useState(() => !window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const [hover, setHover] = useState(false);
  const [visible, setVisible] = useState(true);
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      setVisible(entry.isIntersecting);
      if (!entry.isIntersecting) select(0);
    });
    observer.observe(document.getElementById("hero"));
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    if (!playing || hover || !visible) return;
    const timer = setInterval(() => {
      if (!document.hidden) select((n) => (n + 1) % slides.length);
    }, 10000);
    return () => clearInterval(timer);
  }, [playing, hover, visible]);
  const slide = slides[index];
  return (
    <section
      id="hero"
      className={index ? "banner secondary" : "banner"}
      onPointerEnter={(e) => setHover(e.pointerType === "mouse")}
      onPointerLeave={() => setHover(false)}
    >
      <div className="hero-background" aria-hidden="true" data-testid="hero-background">
        <picture key={slide.src}>
          {index === 0 && <source media="(max-width: 740px)" srcSet="/previews/classroom-mobile.webp" />}
          <img src={slide.src} alt="" fetchPriority="high" />
        </picture>
      </div>
      <div className="section-shell hero-copy">
        <p className="section-kicker">乐启享机器人教学主管</p>
        <h1 data-testid="hero-type-lines">
          {slide.lead}
          <span>{slide.title}</span>
        </h1>
        <p>{slide.text}</p>
        <div className="actions">
          <button
            data-testid="btn-scroll"
            className="primary"
            onClick={() => {
              if (slide.course) setChoice(COURSE_BLOCKS.findIndex((c) => c.id === slide.course));
              jump(slide.target);
            }}
          >
            {slide.action}
            <ArrowRight size={18} />
          </button>
          <button className="white" onClick={() => jump("evidence")}>
            <Images size={17} />
            看课堂现场
          </button>
        </div>
      </div>
      <div className="pager">
        {slides.map((s, i) => (
          <button
            key={s.src}
            aria-label={"第" + (i + 1) + "张"}
            aria-current={i === index}
            onClick={() => {
              select(i);
              play(false);
            }}
          >
            <i />
          </button>
        ))}
        <button aria-label={playing ? "暂停轮播" : "开始轮播"} onClick={() => play(!playing)}>
          {playing ? <Pause /> : <Play />}
        </button>
      </div>
    </section>
  );
}

function AboutSection() {
  const photos = [
    { src: "/media/yang.webp?v=20261228", alt: "杨陶老师", title: "杨陶 · 乐启享机器人教学主管" },
    FEATURE_COURSE_IMAGES[1],
    ROBOT_PROJECT_IMAGES[1],
    FEATURE_COURSE_IMAGES[2],
  ];
  const [n, set] = useState(0);
  const photo = photos[n];
  return (
    <section id="about">
      <div className="section-shell about-grid">
        <div className="about-copy">
          <p className="section-kicker">关于我</p>
          <h2>我和孩子们的机器人课</h2>
          <p>
            我是杨陶，乐启享机器人教学主管，有 6 年一线教学与教研经验。我教乐高搭建、机器人编程和 Scratch 编程，也把
            AI 用进备课和项目复盘。
          </p>
          <p>
            小车跑偏了，问题出在轮子上，还是藏在程序里？我希望孩子每次只改一个地方，观察有什么变化。等他们能讲清楚自己怎么找到问题、又怎么解决它，作品就有了自己的故事。
          </p>
          <button className="text-link" onClick={() => jump("activity")}>
            看看课堂之外的我们 <ArrowRight size={17} />
          </button>
        </div>
        <figure className="about-project-frame">
          <ZoomPhoto src={photo.src} alt={photo.alt}>
            <span>{photo.title}</span>
          </ZoomPhoto>
          <div className="pager">
            <button aria-label="上一张照片" onClick={() => set((n + photos.length - 1) % photos.length)}>
              <ChevronLeft />
            </button>
            {n + 1} / {photos.length}
            <button aria-label="下一张照片" onClick={() => set((n + 1) % photos.length)}>
              <ChevronRight />
            </button>
          </div>
        </figure>
      </div>
    </section>
  );
}

export function CourseDetailSection({ choice, setChoice }) {
  const course = COURSE_BLOCKS[choice];
  return (
    <section id="courses" className="soft">
      <div className="section-shell">
        <header className="course-detail-head">
          <div>
            <p className="section-kicker">我的课程</p>
            <h2>孩子想学点什么？</h2>
          </div>
          <div className="core-hero__courses" role="group" aria-label="核心课程">
            {COURSE_BLOCKS.map((c, i) => (
              <button key={c.id} aria-pressed={choice === i} onClick={() => setChoice(i)}>
                {c.title}
              </button>
            ))}
          </div>
        </header>
        <article key={course.id} id={"course-" + course.id} className="course-panel">
          <div>
            <p className="section-kicker">{course.tagline}</p>
            <h3>{course.title}</h3>
            <p>{course.description}</p>
            <h4>阶段作品</h4>
            <p>{course.output}</p>
            <div className="chips">
              {course.skills.map((s) => (
                <span key={s}>{s}</span>
              ))}
            </div>
            <button className="text-link" onClick={() => jump(choice === 3 ? "ai-practice" : "evidence")}>
              {choice === 3 ? "看 AI 教学实践" : "看课堂作品"}
              <ArrowRight size={17} />
            </button>
          </div>
          <ZoomPhoto src={course.image} alt={course.imageAlt}>
            <span>AI 课程示意图</span>
          </ZoomPhoto>
        </article>
        <ol className="path" aria-label="学习路径">
          {course.path.map((step, i) => (
            <li key={step.title}>
              <b>0{i + 1}</b>
              <div>
                <h4>{step.title}</h4>
                <p>{step.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

function MarqueeStrip() {
  const credentials = [
    { value: "6 年", label: "一线教学与教研" },
    { value: "4 大方向", label: "搭建 · 机器人 · 编程 · AI" },
    { value: "22 件", label: "课堂作品持续记录" },
    { value: "2 类", label: "AI 备课与项目复盘实践" },
  ];

  return (
    <section id="marquee" className="credential-strip" aria-label="教学概览">
      <div className="section-shell credential-grid">
        {credentials.map((item) => (
          <div key={item.value} className="credential-item">
            <strong>{item.value}</strong>
            <span>{item.label}</span>
          </div>
        ))}
      </div>
    </section>
  );
}

function AiPracticeSection() {
  const importance = [
    {
      audience: "对教师",
      title: "把时间还给教学判断",
      desc: "AI 可以参与资料归纳、课程框架生成、分层任务改写、课堂问题设计和反馈初稿整理。教师从大量重复整理中抽身，把时间留给课堂观察、个别引导和价值判断。",
    },
    {
      audience: "对学生",
      title: "让表达与反馈更及时",
      desc: "AI 能帮助孩子整理思路、扩展方案、优化作品说明，也能让过程性反馈更具体。但使用的前提是先动手、先思考、先验证，避免把生成结果直接当成答案。",
    },
    {
      audience: "对未来",
      title: "把 AI 素养变成基本功",
      desc: "未来需要的不只是会打开某个工具，而是能提出好问题、判断信息质量、拆解任务，并与 AI 协作解决真实问题。越早建立正确使用习惯，越能主动驾驭技术。",
    },
  ];

  const offerings = [
    {
      number: "01",
      audience: "面向教师备课与课堂实施",
      title: "可执行的教学包",
      desc: "把课程目标转成一份教师能够直接试做、学生能够逐步完成的教学方案，而不是一份停留在纸面上的课程目录。",
      items: ["课程框架与教学目标", "分层任务与课堂提问", "常见错误与调试提示"],
    },
    {
      number: "02",
      audience: "面向项目复盘与成长沟通",
      title: "看得懂的成长反馈",
      desc: "把搭建、编程、调试和展示过程整理成具体证据，让学生知道自己的进步，也让家长看见学习是如何发生的。",
      items: ["项目过程与能力观察", "个性化下一步学习建议", "作品说明与展示提纲"],
    },
    {
      number: "03",
      audience: "面向学生 AI 素养与作品创作",
      title: "真实的 AI 创作体验",
      desc: "引导学生用 AI 辅助提问、构思、查证、修改和表达，但不直接代写代做，最终完成属于自己的互动作品。",
      items: ["提问、查证与信息判断", "AI 辅助构思和修改", "可演示、可讲述的作品"],
    },
  ];

  const processSteps = [
    { title: "先定目标", desc: "教师先明确学生基础、课程目标、器材条件和最终作品，不让 AI 代替教学设计。" },
    { title: "再给框架", desc: "向 AI 说明目标、限制、输出格式和评价标准，生成课程初稿与备选方案。" },
    { title: "教师试做", desc: "教师逐项筛选、验证事实、亲自试做，删除不适合学生的内容与表达。" },
    { title: "进入课堂", desc: "学生动手、编程、调试和展示；教师记录真实困难、解决策略与课堂反馈。" },
    { title: "复盘迭代", desc: "依据课堂证据修改任务和反馈，把有效方案沉淀为可继续复用的教学资产。" },
  ];

  const cases = [
    {
      number: "01",
      label: "教师端 · 教学准备",
      title: "AI 辅助备课",
      summary: "把一节乐高或机器人课，从课题整理成一份能直接进入课堂的教学包。",
      problem: "课程准备涉及知识拆解、器材安排、分层任务和调试提示，重复整理耗时，也容易遗漏不同基础孩子的需要。",
      workflow: [
        "明确年龄、目标与器材",
        "让 AI 生成课程框架和分层任务",
        "教师试做、筛选与修订",
        "进入课堂后记录反馈",
      ],
      aiDoes: ["整理课程框架与知识路径", "扩展不同难度的任务方案", "生成课堂提问与反馈初稿"],
      teacherDoes: ["确定学习目标与课堂边界", "亲自试做并筛选内容", "根据学生表现二次修订"],
      outputs: ["教学流程", "分层任务单", "课堂提问", "常见错误与调试提示"],
      impact: "减少重复准备，让教师把更多精力投入观察、陪伴和针对性指导。",
    },
    {
      number: "02",
      label: "教师端 · 项目复盘",
      title: "AI 辅助项目复盘",
      summary: "把搭建、编程、调试和展示过程，整理成孩子看得懂的成长记录。",
      problem: "项目课的过程分散在作品、照片和课堂观察里，家长容易只看到最后结果，孩子也缺少一次完整的复盘表达。",
      workflow: [
        "按固定框架记录目标与过程",
        "隐去姓名等可识别信息",
        "AI 辅助整理表达与建议",
        "教师核对后反馈给学生和家长",
      ],
      aiDoes: ["归类观察记录与问题类型", "整理成长反馈的语言草稿", "生成下一步学习建议草案"],
      teacherDoes: ["提供真实观察和作品证据", "核对事实、语气与个体差异", "结合学生情况完成最终反馈"],
      outputs: ["项目成长记录", "下一步学习建议", "作品说明与展示提纲", "可继续迭代的任务"],
      impact: "让过程性成长被看见，让每个孩子获得更具体、更及时的反馈。",
    },
  ];

  return (
    <section id="ai-practice" className="ai-practice-section soft">
      <div className="section-shell">
        <header className="ai-practice-head">
          <div>
            <p className="section-kicker">AI 教学实践</p>
            <h2>我怎样把 AI 用进课堂？</h2>
          </div>
          <p>从设计分层任务到整理项目反馈，我用 AI 辅助备课和复盘，把更多时间留给孩子动手、提问和验证。</p>
        </header>

        <nav className="ai-reading-nav" aria-label="AI 教学板块导读">
          <span>本板块导读</span>
          <a href="#ai-why">
            <b>01</b>为什么重要
          </a>
          <a href="#ai-offerings">
            <b>02</b>能提供什么
          </a>
          <a href="#ai-process">
            <b>03</b>如何落地
          </a>
          <a href="#ai-cases">
            <b>04</b>两个实践
          </a>
        </nav>

        <div id="ai-why" className="ai-importance-grid">
          {importance.map((item, index) => (
            <article key={item.audience} className="ai-importance-card">
              <div className="ai-importance-meta">
                <span>{String(index + 1).padStart(2, "0")}</span>
                <small>{item.audience}</small>
              </div>
              <h3>{item.title}</h3>
              <p>{item.desc}</p>
            </article>
          ))}
        </div>

        <div id="ai-offerings" className="ai-practice-subhead">
          <div>
            <p className="section-kicker">教学支持</p>
            <h3>三类可以直接落地的 AI 教学支持。</h3>
          </div>
          <p>不是泛泛地“教一个工具”，而是提供能够进入备课、课堂、作品和反馈环节的具体成果。</p>
        </div>

        <div className="ai-offerings-grid">
          {offerings.map((item) => (
            <article key={item.number} className="ai-offering-card">
              <div className="ai-offering-head">
                <span>{item.number}</span>
                <small>{item.audience}</small>
              </div>
              <h3>{item.title}</h3>
              <p>{item.desc}</p>
              <ul>
                {item.items.map((entry) => (
                  <li key={entry}>{entry}</li>
                ))}
              </ul>
            </article>
          ))}
        </div>

        <div id="ai-process" className="ai-practice-subhead ai-process-subhead">
          <div>
            <p className="section-kicker">备课流程</p>
            <h3>教师主导、AI 协作、课堂验证的完整闭环。</h3>
          </div>
          <p>AI 负责提高信息处理和方案生成效率，教师负责目标、判断、试做与最终反馈，课堂负责验证它是否真的有效。</p>
        </div>

        <ol className="ai-process-steps">
          {processSteps.map((step, index) => (
            <li key={step.title}>
              <b>{String(index + 1).padStart(2, "0")}</b>
              <h4>{step.title}</h4>
              <p>{step.desc}</p>
            </li>
          ))}
        </ol>

        <div id="ai-cases" className="ai-practice-subhead">
          <div>
            <p className="section-kicker">两个落地实践</p>
            <h3>AI 不只停留在理念层，而是进入真实教学流程。</h3>
          </div>
          <p>下面用两个具体案例，拆解 AI 承担什么、教师负责什么，以及最终能够产出什么。</p>
        </div>

        <div className="ai-cases-grid">
          {cases.map((item) => (
            <article key={item.number} className="ai-case-card">
              <div className="ai-principle-meta">
                <span>{item.number}</span>
                <small>{item.label}</small>
              </div>
              <div className="ai-case-title">
                <h3>{item.title}</h3>
                <p>{item.summary}</p>
              </div>
              <div className="ai-case-detail">
                <div className="ai-case-problem">
                  <span>解决什么问题</span>
                  <p>{item.problem}</p>
                </div>
                <div className="ai-case-workflow">
                  <span>我的做法</span>
                  <ol>
                    {item.workflow.map((step, index) => (
                      <li key={step}>
                        <b>{String(index + 1).padStart(2, "0")}</b>
                        <span>{step}</span>
                      </li>
                    ))}
                  </ol>
                </div>
              </div>
              <div className="ai-role-grid">
                <div className="ai-role ai-role--ai">
                  <span>AI 可以承担</span>
                  <ul>
                    {item.aiDoes.map((task) => (
                      <li key={task}>{task}</li>
                    ))}
                  </ul>
                </div>
                <div className="ai-role ai-role--teacher">
                  <span>教师必须负责</span>
                  <ul>
                    {item.teacherDoes.map((task) => (
                      <li key={task}>{task}</li>
                    ))}
                  </ul>
                </div>
              </div>
              <div className="ai-case-output">
                <span>最终产出</span>
                <div>
                  {item.outputs.map((output) => (
                    <em key={output}>{output}</em>
                  ))}
                </div>
              </div>
              <div className="ai-case-impact">
                <span>教学价值</span>
                <p>{item.impact}</p>
              </div>
            </article>
          ))}
        </div>

        <div className="ai-boundary-note">
          <span>我的两条底线</span>
          <div>
            <em>不把 AI 当答案</em>
            <em>不用 AI 替代陪伴</em>
          </div>
        </div>
      </div>
    </section>
  );
}

function ContactSection({ onSelectQr }) {
  return (
    <section id="contact" className="contact-section">
      <div className="section-shell contact-shell">
        <div className="contact-copy">
          <p className="section-kicker">联系杨陶</p>
          <h2>预约课程，了解孩子的学习路径</h2>
          <p>想了解课程内容、课堂方式或孩子的学习安排，欢迎通过微信或抖音查看作品并预约沟通。</p>
          <div className="contact-intents" aria-label="可沟通事项">
            <span>课程咨询</span>
            <span>课堂了解</span>
            <span>学习规划</span>
          </div>
        </div>
        <div className="contact-grid">
          {CONTACT_ITEMS.map((item) => (
            <button
              key={item.testId}
              type="button"
              onClick={() => onSelectQr({ src: item.src, label: item.label })}
              className="contact-card"
              data-testid={item.testId}
            >
              <span className="section-kicker">{item.label}</span>
              <img src={item.src} alt={item.label} loading="lazy" decoding="async" width="160" height="205" />
              <strong>{item.sub}</strong>
              <span className="zoom-label">
                点击放大
                <ZoomIn className="icon-small" />
              </span>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}

function EvidenceSection() {
  const [showAllGallery, setShowAllGallery] = useState(false);
  const [showStory, setShowStory] = useState(true);

  const visibleGalleryItems = showAllGallery ? EVIDENCE_GALLERY_ITEMS : FEATURED_GALLERY_ITEMS;
  return (
    <section id="evidence" className="evidence-section">
      <div className="section-shell evidence-shell">
        <div className="evidence-heading">
          <div className="evidence-copy">
            <p className="section-kicker">教学案例</p>
            <h2 className="evidence-title">孩子们的课堂现场</h2>
          </div>
          <p className="evidence-brief">从第一块积木到一间智能小屋，看看孩子怎样搭建、调试和展示。</p>
        </div>

        <div className="evidence-stage">
          <article className="evidence-spotlight evidence-surface">
            <div className="evidence-spotlight-media">
              <ZoomPhoto src="/media/restored/classroom-large-bricks.webp?v=20261228" alt="学员与齿轮传动小车作品" />
              <div className="evidence-feature-title" data-testid="stats">
                课堂项目现场
              </div>
            </div>

            <div className="evidence-spotlight-copy">
              <p className="section-kicker">课堂项目</p>
              <h3>从兴趣到作品</h3>
              <p>课堂能参与，作品能展示，成长能被记录。</p>
              <div className="evidence-ribbon">
                <span>大颗粒</span>
                <span>小颗粒</span>
                <span>WeDo</span>
                <span>Scratch</span>
              </div>
            </div>
          </article>

          <aside className="evidence-side-notes">
            <div className="evidence-note evidence-note-outline evidence-focus-card evidence-surface">
              <div className="evidence-focus-head">
                <p className="section-kicker">课程方向</p>
                <span>AI 辅助示意图</span>
              </div>
              <div className="evidence-focus-grid">
                {FOCUS_COURSE_IMAGES.map((item) => (
                  <figure key={item.label} className="evidence-focus-item">
                    <ZoomPhoto src={item.src} alt={item.alt} />
                    <figcaption>{item.label}</figcaption>
                  </figure>
                ))}
              </div>
            </div>

            <div className="evidence-note evidence-note-solid evidence-surface">
              <div className="evidence-path-head">
                <p className="section-kicker">成长路径</p>
                <h3>从一次拼搭，到一件完整作品</h3>
              </div>
              <p className="evidence-path-intro">
                不追求一步到位，而是在三个清晰的阶段里，让孩子边做、边想、边表达。
              </p>
              <div className="evidence-timeline">
                <div className="evidence-timeline-item">
                  <b>01</b>
                  <div className="evidence-timeline-copy">
                    <h4>动手拼搭</h4>
                    <p>认识结构与连接，把脑海里的想法搭出来。</p>
                  </div>
                </div>
                <div className="evidence-timeline-item">
                  <b>02</b>
                  <div className="evidence-timeline-copy">
                    <h4>理解编程</h4>
                    <p>用指令控制动作，让作品按自己的想法动起来。</p>
                  </div>
                </div>
                <div className="evidence-timeline-item">
                  <b>03</b>
                  <div className="evidence-timeline-copy">
                    <h4>完成作品</h4>
                    <p>反复调试、勇敢展示，把过程讲成自己的故事。</p>
                  </div>
                </div>
              </div>
              <div className="evidence-path-outcome">
                <span>看得见的成长</span>
                <div className="evidence-path-tags">
                  <span>结构思维</span>
                  <span>编程逻辑</span>
                  <span>表达能力</span>
                </div>
              </div>
            </div>
          </aside>
        </div>

        <div className="evidence-columns">
          <article id="achievements" className="evidence-story evidence-surface">
            <div className="evidence-story-head">
              <p className="section-kicker">学员项目 · 智能家居</p>
              <h3>智能家居</h3>
            </div>
            <p className="evidence-story-summary">
              围绕传感器、执行器与程序控制，完成一个能感知、能联动、也能公开展示的智能小屋。
            </p>
            <div className="evidence-story-grid">
              {FEATURE_COURSE_IMAGES.map((item, index) => (
                <article
                  key={item.src}
                  className={`evidence-story-card evidence-story-card-photo ${item.featured ? "is-featured" : ""}`}
                  data-testid={`achievement-${index}`}
                >
                  <ZoomPhoto src={item.src} alt={item.alt} />
                  <div className="evidence-story-card-caption">
                    <span>{item.num}</span>
                    <h4>{item.title}</h4>
                  </div>
                </article>
              ))}
            </div>
          </article>

          <article id="certifications" className="evidence-certifications evidence-surface">
            <div className="evidence-story-head">
              <p className="section-kicker">学员项目 · 服务三轮车</p>
              <h3>服务三轮车</h3>
            </div>
            <p className="evidence-story-summary">
              从结构搭建、动力控制到任务测试，经历一次完整的工程设计、调试与迭代。
            </p>
            <div className="evidence-cert-stack">
              {ROBOT_PROJECT_IMAGES.map((item, index) => (
                <article key={item.src} className="evidence-cert-photo" data-testid={`cert-${index}`}>
                  <ZoomPhoto src={item.src} alt={item.alt} />
                  <div className="evidence-cert-photo-caption">
                    <span>{item.num}</span>
                    <h4>{item.title}</h4>
                  </div>
                </article>
              ))}
            </div>
          </article>
        </div>

        <div id="works" className="evidence-gallery-heading">
          <div>
            <p className="section-kicker">学员作品</p>
            <h3>课堂展示</h3>
          </div>
          <div className="evidence-gallery-aside">
            <p>{showAllGallery ? "22 张学员作品记录" : "6 张精选作品"}</p>
            <button
              type="button"
              className="gallery-toggle"
              aria-expanded={showAllGallery}
              onClick={() => setShowAllGallery((current) => !current)}
            >
              {showAllGallery ? "收起更多作品" : "查看全部 22 张作品"}
              <span aria-hidden="true">{showAllGallery ? "↑" : "↓"}</span>
            </button>
          </div>
        </div>

        <WorkGallery items={visibleGalleryItems} />

        <section id="activity" className="story-triptych" data-testid="story-banner" aria-label="教学故事">
          <header className="story-triptych-head">
            <div>
              <p className="section-kicker">活动纪实</p>
              <h3>一起庆祝，一起长大</h3>
            </div>
            <div className="story-triptych-aside">
              <p>生日会、节日活动与亲子陪伴，记录课堂之外同样珍贵的成长瞬间。</p>
              <button
                type="button"
                className="gallery-toggle gallery-toggle--story"
                aria-expanded={showStory}
                onClick={() => setShowStory((current) => !current)}
              >
                {showStory ? "收起活动纪实" : "展开活动纪实（15 张）"}
                <span aria-hidden="true">{showStory ? "↑" : "↓"}</span>
              </button>
            </div>
          </header>
          {showStory && <StoryFolio items={STORY_GALLERY_IMAGES} />}
        </section>
      </div>
    </section>
  );
}

const projects = [
  {
    id: "forest",
    name: "乐享造物",
    line: "搭一座溪边小镇",
    desc: "在风起溪湾铺路、架桥、建房子，把零散的建筑连成一座小镇。",
    url: "https://codebn.cn/forest/",
  },
  {
    id: "english",
    name: "乐享英语",
    line: "听单词，闯关卡",
    desc: "选好教材和单元，在竞速、闯关和益智游戏里练听力、记单词。",
    url: "https://eng.codebn.cn/",
  },
  {
    id: "math",
    name: "乐享数学",
    line: "去数学小镇探险",
    desc: "跟着教材地图练口算，到超市、餐厅和农场里解决数学问题。",
    url: "https://math.codebn.cn/",
  },
  {
    id: "island",
    name: "乐享岛",
    line: "和宠物一起长大",
    desc: "和宠物伙伴探索海岛、照顾菜园，一起完成家里的小任务。",
    url: "https://codebn.cn/lexiang/",
  },
];

function ProjectShowcaseSection() {
  return (
    <section id="projects" className="project-showcase-section" aria-labelledby="project-title">
      <div className="section-shell">
        <header className="project-showcase-head">
          <div>
            <p className="section-kicker">参与研发项目</p>
            <h2 id="project-title">把学习做成游戏</h2>
          </div>
          <p>点击海报，和孩子一起试试这四个项目。</p>
        </header>
        <div className="project-grid">
          {projects.map(({ id, name, line, desc, url }) => (
            <a
              className="project-poster"
              key={id}
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={"打开" + name + "（新窗口）"}
            >
              <img
                src={"/media/projects/" + id + "-cover.webp"}
                srcSet={"/previews/" + id + "-cover.webp 720w, /media/projects/" + id + "-cover.webp 1440w"}
                sizes="(max-width: 740px) 89vw, (max-width: 1440px) 42vw, 604px"
                alt={name + " · " + line}
                loading="lazy"
                decoding="async"
                width="1440"
                height="810"
              />
              <div className="project-caption">
                <h3>
                  {name}
                  <span>
                    去体验 <ArrowRight aria-hidden="true" size={18} />
                  </span>
                </h3>
                <p>{desc}</p>
              </div>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}

function HomePage() {
  useEffect(() => {
    const id = window.location.hash.slice(1);
    if (!id || id === "root") return;
    // Lazy images above the requested section can move the target after the initial render.
    const section = document.getElementById(id);
    if (!section || !section.closest(".site-page")) return;
    const align = () => section.scrollIntoView({ behavior: "instant" });
    align();
    if (!window.ResizeObserver) return;
    const observer = new ResizeObserver(align);
    observer.observe(document.body);
    const controller = new AbortController();
    function stop() {
      observer.disconnect();
      controller.abort();
    }
    for (const event of ["pointerdown", "wheel", "keydown", "hashchange"]) {
      window.addEventListener(event, stop, { signal: controller.signal });
    }
    const timer = window.setTimeout(stop, 2000);
    return () => {
      window.clearTimeout(timer);
      stop();
    };
  }, []);

  const [choice, setChoice] = useState(0);
  const [selectedQr, setSelectedQr] = useState(null);

  return (
    <main className="site-page">
      <Header />
      {selectedQr ? (
        <QrModal src={selectedQr.src} label={selectedQr.label} onClose={() => setSelectedQr(null)} />
      ) : null}
      <HeroSection setChoice={setChoice} />
      <AboutSection />
      <MarqueeStrip />
      <CourseDetailSection choice={choice} setChoice={setChoice} />
      <EvidenceSection />
      <AiPracticeSection />
      <ProjectShowcaseSection />
      <ContactSection onSelectQr={setSelectedQr} />
      <footer className="site-footer">
        <span>© {new Date().getFullYear()} 杨陶 / 乐启享机器人教学主管 / 保留所有权利</span>
      </footer>
    </main>
  );
}

export default function App() {
  return (
    <div className="profile">
      <HomePage />
    </div>
  );
}
