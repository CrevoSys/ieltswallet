import { TestPart } from "../../types";

// Cambridge IELTS Book 1 - Listening - Test 1
export const test1Parts: TestPart[] = [
  {
    partNumber: 1,
    title: "Part 1: Accommodation Enquiry",
    instructions:
      "Complete the form below. Write NO MORE THAN TWO WORDS AND/OR A NUMBER for each answer.",
    questions: [
      { id: 1, label: "1. Name:", type: "gap-fill", placeholder: "e.g. John Smith" },
      { id: 2, label: "2. Contact number:", type: "gap-fill", placeholder: "e.g. 0412 345 678" },
      { id: 3, label: "3. Current address:", type: "gap-fill", placeholder: "Enter address" },
      { id: 4, label: "4. Type of accommodation:", type: "gap-fill", placeholder: "e.g. flat / house" },
      { id: 5, label: "5. Maximum rent per month:", type: "gap-fill", placeholder: "e.g. $500" },
      { id: 6, label: "6. Preferred area:", type: "gap-fill", placeholder: "e.g. North / South" },
      { id: 7, label: "7. Required by (date):", type: "gap-fill", placeholder: "e.g. 1st March" },
      { id: 8, label: "8. Number of bedrooms:", type: "gap-fill", placeholder: "e.g. 2" },
      { id: 9, label: "9. Special requirements:", type: "gap-fill", placeholder: "e.g. parking / garden" },
      { id: 10, label: "10. How heard about agency:", type: "gap-fill", placeholder: "e.g. newspaper" },
    ],
  },
  {
    partNumber: 2,
    title: "Part 2: Campus Tour Guide",
    instructions:
      "Complete the notes below. Write NO MORE THAN THREE WORDS for each answer.",
    questions: [
      { id: 11, label: "11. The Student Union building is beside the:", type: "gap-fill", placeholder: "Enter answer" },
      { id: 12, label: "12. The cafeteria is on the ___ floor:", type: "gap-fill", placeholder: "Enter answer" },
      { id: 13, label: "13. Library opening hours on weekdays:", type: "gap-fill", placeholder: "e.g. 8am - 9pm" },
      { id: 14, label: "14. To borrow books, students need a:", type: "gap-fill", placeholder: "Enter answer" },
      { id: 15, label: "15. The sports centre has a ___ pool:", type: "gap-fill", placeholder: "Enter answer" },
      { id: 16, label: "16. Gym membership costs ___ per semester:", type: "gap-fill", placeholder: "Enter amount" },
      { id: 17, label: "17. The medical centre is open until:", type: "gap-fill", placeholder: "Enter time" },
      { id: 18, label: "18. Parking permits are available from:", type: "gap-fill", placeholder: "Enter answer" },
      { id: 19, label: "19. International students should visit the ___ office:", type: "gap-fill", placeholder: "Enter answer" },
      { id: 20, label: "20. The welcome party is on:", type: "gap-fill", placeholder: "Enter date" },
    ],
  },
  {
    partNumber: 3,
    title: "Part 3: Academic Discussion",
    instructions:
      "Choose the correct letter, A, B or C.",
    questions: [
      { id: 21, label: "21. What is the main topic of the discussion?", type: "multiple-choice", placeholder: "Select A, B, or C", options: ["A. Research methods", "B. Essay structure", "C. Exam preparation"] },
      { id: 22, label: "22. The tutor recommends starting with:", type: "multiple-choice", placeholder: "Select A, B, or C", options: ["A. Reading list", "B. Research question", "C. Introduction draft"] },
      { id: 23, label: "23. How many sources are required?", type: "multiple-choice", placeholder: "Select A, B, or C", options: ["A. At least 5", "B. At least 10", "C. At least 15"] },
      { id: 24, label: "24. The deadline for the first draft is:", type: "multiple-choice", placeholder: "Select A, B, or C", options: ["A. End of week 4", "B. End of week 6", "C. End of week 8"] },
      { id: 25, label: "25. What format should the bibliography follow?", type: "multiple-choice", placeholder: "Select A, B, or C", options: ["A. APA style", "B. Harvard style", "C. MLA style"] },
      { id: 26, label: "26. The student's biggest concern is:", type: "multiple-choice", placeholder: "Select A, B, or C", options: ["A. Time management", "B. Finding sources", "C. Word count"] },
      { id: 27, label: "27. The tutor suggests visiting the:", type: "multiple-choice", placeholder: "Select A, B, or C", options: ["A. Writing centre", "B. Computer lab", "C. Library archives"] },
      { id: 28, label: "28. Group presentations are in:", type: "multiple-choice", placeholder: "Select A, B, or C", options: ["A. Week 10", "B. Week 11", "C. Week 12"] },
      { id: 29, label: "29. The weighting of the essay is:", type: "multiple-choice", placeholder: "Select A, B, or C", options: ["A. 30%", "B. 40%", "C. 50%"] },
      { id: 30, label: "30. Next tutorial is on:", type: "multiple-choice", placeholder: "Select A, B, or C", options: ["A. Monday", "B. Wednesday", "C. Friday"] },
    ],
  },
  {
    partNumber: 4,
    title: "Part 4: Lecture on Marine Biology",
    instructions:
      "Complete the notes below. Write NO MORE THAN TWO WORDS for each answer.",
    questions: [
      { id: 31, label: "31. The lecture focuses on marine ecosystems in the:", type: "gap-fill", placeholder: "Enter answer" },
      { id: 32, label: "32. Coral reefs support over ___ species of fish:", type: "gap-fill", placeholder: "Enter number" },
      { id: 33, label: "33. The main threat to coral reefs is:", type: "gap-fill", placeholder: "Enter answer" },
      { id: 34, label: "34. Sea temperature has risen by ___ degrees:", type: "gap-fill", placeholder: "Enter number" },
      { id: 35, label: "35. The research team collected data over ___ years:", type: "gap-fill", placeholder: "Enter number" },
      { id: 36, label: "36. Pollution mainly comes from:", type: "gap-fill", placeholder: "Enter answer" },
      { id: 37, label: "37. The conservation program started in:", type: "gap-fill", placeholder: "Enter year" },
      { id: 38, label: "38. Local communities are involved in:", type: "gap-fill", placeholder: "Enter answer" },
      { id: 39, label: "39. Funding comes primarily from:", type: "gap-fill", placeholder: "Enter answer" },
      { id: 40, label: "40. Future research will focus on:", type: "gap-fill", placeholder: "Enter answer" },
    ],
  },
];
