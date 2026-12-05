import type { ReactNode } from "react";

interface ResultCardProps {
  title: string;
  description: string;
  children?: ReactNode;
}

export const ResultCard = ({ title, description, children }: ResultCardProps) => (
  <div className="w-full max-w-md p-6 mx-auto mt-10 space-y-4 text-center bg-white border border-gray-200 shadow-sm rounded-xl">
    <h1 className="text-xl font-semibold text-gray-900">{title}</h1>
    <p className="text-sm text-gray-600">{description}</p>
    {children}
  </div>
);