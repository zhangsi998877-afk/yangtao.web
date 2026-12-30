import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { vi } from "vitest";

import App from "../../src/App.jsx";

describe("Yang Tao teaching profile", () => {
  test("renders the refreshed sections and classroom navigation", () => {
    render(<App />);

    expect(screen.getByTestId("hero-background")).toBeInTheDocument();
    expect(screen.getByTestId("hero-type-lines")).toHaveTextContent("你好，我是杨陶");
    expect(screen.getByTestId("btn-scroll").tagName).toBe("BUTTON");

    for (const id of ["hero", "marquee", "about", "courses", "ai-practice", "evidence", "projects", "contact"]) {
      expect(document.getElementById(id)).toBeInTheDocument();
    }
    expect(document.querySelector("#hero .core-hero__courses")).not.toBeInTheDocument();
    expect(document.querySelector("#courses .core-hero__courses")).toBeInTheDocument();
    expect([...document.querySelectorAll("main > section")].slice(0, 2).map((section) => section.id)).toEqual([
      "hero",
      "about",
    ]);

    const nav = screen.getByRole("navigation", { name: "页面导航" });
    expect(
      within(nav)
        .getAllByRole("button")
        .map((button) => button.textContent.trim()),
    ).toEqual(["首页", "关于我", "我的课程", "课堂现场", "AI 教学", "参与研发"]);
  });

  test("presents the current role and teaching subjects", () => {
    render(<App />);

    expect(screen.getAllByText("杨陶 · 乐启享机器人教学主管").length).toBeGreaterThan(0);
    expect(screen.getByTestId("hero-type-lines")).toHaveTextContent("你好，我是杨陶");
    expect(screen.getByText(/我教乐高搭建、机器人编程和 Scratch 编程/)).toBeInTheDocument();
    expect(screen.getByText("22 件")).toBeInTheDocument();
    expect(screen.getByText("课堂作品持续记录")).toBeInTheDocument();
    expect(screen.getByText("2 类")).toBeInTheDocument();
    expect(screen.getByText("AI 备课与项目复盘实践")).toBeInTheDocument();
    const courseSection = document.getElementById("courses");
    expect(within(courseSection).getByRole("button", { name: /放大查看.*乐高搭建/ })).toBeInTheDocument();
    expect(within(courseSection).getAllByRole("button", { name: "乐高搭建" })).toHaveLength(1);
    expect(within(courseSection).getByRole("button", { name: /机器人编程/ })).toBeInTheDocument();
    expect(within(courseSection).getByRole("button", { name: /Scratch 编程/ })).toBeInTheDocument();
    expect(within(courseSection).getByRole("button", { name: /AI 教学/ })).toBeInTheDocument();
    for (const [name, file] of [
      ["乐高搭建", "lego-building"],
      ["机器人编程", "robot-programming"],
      ["Scratch 编程", "scratch-coding"],
      ["AI 教学", "ai-teaching"],
    ]) {
      const tab = within(courseSection).getByRole("button", { name });
      fireEvent.click(tab);
      expect(tab).toHaveAttribute("aria-pressed", "true");
      expect(within(courseSection).getByRole("heading", { name })).toBeInTheDocument();
      expect(within(courseSection).getByRole("img")).toHaveAttribute("src", "/media/courses/" + file + ".webp");
    }
    expect(screen.getByText(/我是杨陶，乐启享机器人教学主管/)).toBeInTheDocument();
    expect(
      within(document.getElementById("ai-practice")).getByRole("heading", { name: "AI 辅助备课" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "AI 辅助项目复盘" })).toBeInTheDocument();
    const aiReadingNav = screen.getByRole("navigation", { name: "AI 教学板块导读" });
    expect(within(aiReadingNav).getByRole("link", { name: /为什么重要/ })).toHaveAttribute("href", "#ai-why");
    expect(within(aiReadingNav).getByRole("link", { name: /能提供什么/ })).toHaveAttribute("href", "#ai-offerings");
    expect(within(aiReadingNav).getByRole("link", { name: /如何落地/ })).toHaveAttribute("href", "#ai-process");
    expect(within(aiReadingNav).getByRole("link", { name: /两个实践/ })).toHaveAttribute("href", "#ai-cases");
    expect(screen.getByRole("heading", { name: "把时间还给教学判断" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "让表达与反馈更及时" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "把 AI 素养变成基本功" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "三类可以直接落地的 AI 教学支持。" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "可执行的教学包" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "看得懂的成长反馈" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "真实的 AI 创作体验" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "教师主导、AI 协作、课堂验证的完整闭环。" })).toBeInTheDocument();
    expect(screen.getByText("先定目标")).toBeInTheDocument();
    expect(screen.getByText("教师试做")).toBeInTheDocument();
    expect(screen.getByText("复盘迭代")).toBeInTheDocument();
    expect(screen.getByText("AI 不只停留在理念层，而是进入真实教学流程。")).toBeInTheDocument();
    expect(screen.getAllByText("AI 可以承担")).toHaveLength(2);
    expect(screen.getAllByText("常见错误与调试提示").length).toBeGreaterThanOrEqual(2);
    expect(screen.getByText("项目成长记录")).toBeInTheDocument();
    expect(screen.queryByText("不泄露学生隐私")).not.toBeInTheDocument();
    expect(screen.getByText("我的两条底线")).toBeInTheDocument();
    expect(screen.getByText(/完成一个能感知、能联动、也能公开展示的智能小屋/)).toBeInTheDocument();
    expect(screen.getByText(/经历一次完整的工程设计、调试与迭代/)).toBeInTheDocument();
    const projectSection = within(document.getElementById("projects"));
    expect(projectSection.getAllByRole("link")).toHaveLength(4);
    for (const [name, slug, url] of [
      ["乐享造物", "forest", "https://codebn.cn/forest/"],
      ["乐享英语", "english", "https://eng.codebn.cn/"],
      ["乐享数学", "math", "https://math.codebn.cn/"],
      ["乐享岛", "island", "https://codebn.cn/lexiang/"],
    ]) {
      const link = projectSection.getByRole("link", { name: "打开" + name + "（新窗口）" });
      expect(link).toHaveAttribute("href", url);
      expect(link).toHaveAttribute("target", "_blank");
      expect(link).toHaveAttribute("rel", "noopener noreferrer");
      expect(within(link).getByRole("heading", { name: new RegExp(name) })).toBeInTheDocument();
      expect(within(link).getByRole("img")).toHaveAttribute("src", "/media/projects/" + slug + "-cover.webp");
    }

    expect(screen.getByRole("heading", { name: "预约课程，了解孩子的学习路径" })).toBeInTheDocument();
    expect(screen.queryByText(/合作/)).not.toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "从一次拼搭，到一件完整作品" })).toBeInTheDocument();
    expect(screen.getByText("反复调试、勇敢展示，把过程讲成自己的故事。")).toBeInTheDocument();
    expect(screen.getAllByText("结构思维").length).toBeGreaterThan(0);
    expect(screen.getByText("AI 辅助示意图")).toBeInTheDocument();
    const focusGrid = document.querySelector(".evidence-focus-grid");
    const focusImages = within(focusGrid).getAllByRole("img");
    expect(focusImages).toHaveLength(4);
    expect(focusImages.map((image) => image.getAttribute("src"))).toEqual([
      "/media/focus/focus-large-bricks.webp",
      "/media/focus/focus-small-bricks.webp",
      "/media/focus/focus-wedo.webp",
      "/media/focus/focus-scratch.webp",
    ]);
    for (const label of ["大颗粒", "小颗粒", "WeDo", "Scratch"]) {
      expect(within(focusGrid).getByText(label)).toBeInTheDocument();
    }
  });

  test("uses the new classroom illustration and retains the teacher portrait", () => {
    render(<App />);

    const heroBackground = screen.getByTestId("hero-background");
    expect(heroBackground.querySelector("img")).toHaveAttribute("src", "/media/yang-classroom.webp");
    expect(document.querySelector(".about-project-frame img")).toHaveAttribute("src", "/media/yang.webp?v=20261228");
    expect(document.querySelector(".about-lifestyle-frame")).not.toBeInTheDocument();
    expect(screen.queryByAltText("杨陶老师户外生活照")).not.toBeInTheDocument();
  });

  test("scrolls to sections from the classroom navigation", () => {
    render(<App />);

    const contact = document.getElementById("contact");
    const scrollSpy = vi.spyOn(contact, "scrollIntoView");

    fireEvent.click(screen.getByRole("button", { name: "联系我" }));

    expect(scrollSpy).toHaveBeenCalledWith({ behavior: "smooth" });
  });

  test("scrolls from the hero to the course section inside the same page", () => {
    render(<App />);

    const courses = document.getElementById("courses");
    const scrollSpy = vi.spyOn(courses, "scrollIntoView");

    fireEvent.click(screen.getByTestId("btn-scroll"));

    expect(scrollSpy).toHaveBeenCalledWith({ behavior: "smooth" });
    expect(window.location.pathname).toBe("/");
  });

  test("opens the Scratch course from its banner", () => {
    render(<App />);
    fireEvent.click(screen.getByRole("button", { name: "第3张" }));
    fireEvent.click(screen.getByTestId("btn-scroll"));
    expect(within(document.getElementById("courses")).getByRole("button", { name: "Scratch 编程" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
  });

  test("keeps the chosen theme on reload and dismisses navigation on an outside tap", () => {
    const page = render(<App />);
    fireEvent.click(screen.getByRole("button", { name: "切换深色" }));
    page.unmount();
    render(<App />);
    expect(document.documentElement.dataset.theme).toBe("night");
    fireEvent.click(screen.getByRole("button", { name: "切换浅色" }));
    localStorage.removeItem("yt-theme");
    const toggle = screen.getByRole("button", { name: "导航菜单" });
    fireEvent.click(toggle);
    expect(toggle).toHaveAttribute("aria-expanded", "true");
    fireEvent.pointerDown(document.body);
    expect(toggle).toHaveAttribute("aria-expanded", "false");
  });

  test("uses small previews and opens the original portrait only on demand", () => {
    render(<App />);
    const hero = screen.getByTestId("hero-background");
    expect(hero.querySelector("source")).toHaveAttribute("srcset", "/previews/classroom-mobile.webp");
    const frame = document.querySelector(".about-project-frame");
    expect(frame.querySelector(".zoom-photo img")).toHaveAttribute("srcset", "/previews/yang.webp 1x");
    expect(frame.querySelector("dialog img")).toBeNull();
    fireEvent.click(frame.querySelector(".zoom-photo"));
    expect(frame.querySelector("dialog img")).toHaveAttribute("src", "/media/yang.webp?v=20261228");
    expect(document.querySelector(".ring-image")).toHaveAttribute("loading", "lazy");
    expect(document.querySelector(".work-disc img")).toHaveAttribute("loading", "lazy");
  });

  test("opens and closes the contact QR modal", async () => {
    render(<App />);

    expect(within(screen.getByTestId("contact-douyin")).getByRole("img")).toHaveAttribute(
      "src",
      "/qr-douyin.jpg?v=20261228-02",
    );
    fireEvent.click(screen.getByTestId("contact-wechat"));

    expect(screen.getByText("长按或扫码查看")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "关闭" }));

    await waitFor(() => {
      expect(screen.queryByText("长按或扫码查看")).not.toBeInTheDocument();
    });
  });
});
