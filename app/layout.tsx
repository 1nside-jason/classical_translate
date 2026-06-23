import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "白话文言互转",
  description: "用 DeepSeek 做一个轻量的白话文与文言文双向转换原型",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}
