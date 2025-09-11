import { Button } from "@/components/ui/button";
import React from "react";

export default function DetailsPage() {
  return (
    <main style={{ padding: "2rem" }}>
      <h1>Details Page</h1>
      <p>
        This is the details route at <code>/details</code>.
        <Button>Back to home</Button>
      </p>
    </main>
  );
}
