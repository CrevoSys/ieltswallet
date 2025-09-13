import React from "react";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import { Card } from "./ui/card";
import { cn } from "@/lib/utils";

export default function TestCard() {
  const testTypes = [
    {
      title: "Listening Test",
      duration: "30-40 minutes",
      sections: 4,
      questions: 40,
      difficulty: "Intermediate",
      available: true,
    },
    {
      title: "Reading Test",
      duration: "60 minutes",
      sections: 3,
      questions: 40,
      difficulty: "Advanced",
      available: true,
    },
    {
      title: "Writing Test",
      duration: "60 minutes",
      sections: 2,
      questions: 2,
      difficulty: "Advanced",
      available: true,
    },
    {
      title: "Speaking Test",
      duration: "11-14 minutes",
      sections: 3,
      questions: "Variable",
      difficulty: "Upcoming",
      available: false,
    },
  ];

  return (
    <div className="md:py-16 py-10 px-4 container mx-auto">
      <h2 className="text-4xl font-bold text-center mb-4">Practice Tests</h2>
      <p className="text-center text-gray-600 mb-12">
        Take full-length practice tests that simulate real IELTS exam conditions
      </p>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {testTypes.map((test) => (
          <Card
            key={test.title}
            className={cn(
              "bg-white p-6 flex flex-col h-full",
              !test.available && "opacity-90"
            )}>
            <div className="mb-4">
              <div className="flex justify-between items-start">
                <h3 className="text-lg font-semibold">{test.title}</h3>
                <Badge
                  variant={
                    test.difficulty === "Intermediate" ? "secondary" : "default"
                  }
                  className={cn(
                    test.difficulty === "Intermediate"
                      ? "bg-amber-100 text-amber-700"
                      : test.difficulty === "Upcoming"
                      ? "bg-black text-white"
                      : "bg-rose-100 text-rose-700"
                  )}>
                  {test.difficulty}
                </Badge>
              </div>
              <p className="text-gray-600 mt-2">
                Comprehensive practice test with realistic conditions
              </p>
            </div>

            <div className="flex flex-col gap-4">
              <div className="flex items-center gap-2">
                <div className="text-gray-500">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round">
                    <circle cx="12" cy="12" r="10" />
                    <polyline points="12 6 12 12 16 14" />
                  </svg>
                </div>
                <span className="text-sm">{test.duration}</span>
              </div>

              <div className="flex items-center gap-2">
                <div className="text-gray-500">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round">
                    <path d="M21 5H3" />
                    <path d="M21 12H3" />
                    <path d="M21 19H3" />
                  </svg>
                </div>
                <span className="text-sm">{test.sections} sections</span>
              </div>

              <div className="flex items-center gap-2">
                <div className="text-gray-500">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round">
                    <path d="M12 2v6.5l4 4" />
                    <path d="M18.5 7.5c2.33 2.5 2.33 6.5 0 9s-5.77 2.5-8.1 0-.73-6.5 0-9 5.77-2.5 8.1 0" />
                  </svg>
                </div>
                <span className="text-sm">{test.questions} questions</span>
              </div>
            </div>

            <div className="mt-auto">
              {test.available ? (
                <Button className="w-full bg-gradient-primary">
                  Start Practice Test
                </Button>
              ) : (
                <div className="text-center">
                  <Button variant="outline" className="w-full">
                    Coming soon
                  </Button>
                </div>
              )}
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
