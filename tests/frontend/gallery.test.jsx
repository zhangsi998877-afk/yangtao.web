import { fireEvent, render, screen, within } from "@testing-library/react";

import App from "../../src/App.jsx";

describe("original photo galleries", () => {
  test("shows a curated set first and expands to all 22 student project photos", () => {
    render(<App />);

    const gallery = screen.getByTestId("yt-photo-wall");
    const featuredImages = within(gallery).getAllByRole("img");
    expect(featuredImages).toHaveLength(6);
    expect(featuredImages[0]).toHaveAttribute("src", "/2b1084204179f408ae1968e8fd15f503.jpg");
    expect(featuredImages[0]).toHaveAttribute("alt", "双联小屋作品");

    fireEvent.click(screen.getByRole("button", { name: /查看全部 22 张作品/ }));
    const images = within(gallery).getAllByRole("img");

    expect(images).toHaveLength(22);
    expect(images[0]).toHaveAttribute("src", "/media/restored/classroom-large-bricks.webp?v=20261228");
    expect(images[0]).toHaveAttribute("alt", "齿轮传动小车");
    expect(images.every((image) => image.getAttribute("alt")?.length > 0)).toBe(true);
  });

  test("keeps the activity moments as an honest birthday-event gallery", () => {
    render(<App />);

    const story = screen.getByTestId("story-banner");
    const images = within(story).getAllByRole("img");

    expect(images).toHaveLength(15);
    expect(screen.getByRole("heading", { name: "一起庆祝，一起长大" })).toBeInTheDocument();
    expect(images[0]).toHaveAttribute("alt", "生日会 · 手提小灯笼");
    fireEvent.click(within(story).getByRole("button", { name: /收起活动纪实/ }));
    expect(within(story).queryAllByRole("img")).toHaveLength(0);
  });
});

test("the birthday archive switches layouts, wraps, and keeps its selected photo", () => {
  render(<App />);
  const archive = within(screen.getByTestId("story-track"));
  const shelf = archive.getByRole("button", { name: "书架" });
  fireEvent.click(shelf);
  expect(shelf).toHaveAttribute("aria-pressed", "true");
  fireEvent.click(archive.getByRole("button", { name: "上一张活动照片" }));
  const last = archive.getByTestId("story-card-14");
  expect(last).toHaveAttribute("aria-current", "true");
  fireEvent.keyDown(last, { key: "ArrowRight" });
  expect(archive.getByTestId("story-card-0")).toHaveAttribute("aria-current", "true");
  fireEvent.click(archive.getByRole("button", { name: "选择分享蛋糕" }));
  fireEvent.click(archive.getByRole("button", { name: "波浪" }));
  expect(shelf).toHaveAttribute("aria-pressed", "false");
  expect(archive.getByTestId("story-card-1")).toHaveAttribute("aria-current", "true");
});

test("keeps the selected work and frame when expanding the classroom gallery", () => {
  render(<App />);
  const gallery = within(screen.getByTestId("yt-photo-wall"));
  fireEvent.click(gallery.getByRole("button", { name: "下一件作品" }));
  fireEvent.click(gallery.getByRole("button", { name: "晚霞橙" }));
  fireEvent.click(screen.getByRole("button", { name: /查看全部 22 张作品/ }));
  expect(gallery.getByRole("button", { name: "晚霞橙" })).toHaveAttribute("aria-pressed", "true");
  expect(gallery.getByRole("button", { name: "彩色树形齿轮作品" })).toHaveAttribute("aria-current","true");
});
