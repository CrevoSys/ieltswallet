import React from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "./ui/card";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";

const Pricing = () => {
  return (
    <div>
      {/* Cambridge Materials Section */}
      <section className="py-16 bg-blue-50 px-4 bg-gradient-card">
        <div className="container mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold mb-6">
              Cambridge Practice Materials
            </h2>
            <p className="text-xl text-muted-foreground mx-auto">
              Access authentic Cambridge IELTS books 1-19 with interactive
              features
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <Card className="card-academic hover-lift bg-gradient-primary text-white">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>Free Access</CardTitle>
                  <Badge>Books 1-5</Badge>
                </div>
                <CardDescription className=" pt-4 text-gray-200">
                  Start your preparation with the first 5 Cambridge books
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-sm text-gray-300">
                  <li>• 20 complete practice tests</li>
                  <li>• Basic highlighting features</li>
                  <li>• Standard timer functionality</li>
                </ul>
                <Button className="w-full mt-6 text-black" variant="outline">
                  Current Package
                </Button>
              </CardContent>
            </Card>

            <Card className="card-academic hover-lift border-blue-300 shadow-glow">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>Premium Access</CardTitle>
                  <Badge className="bg-gradient-primary text-white">
                    Books 1-19
                  </Badge>
                </div>
                <CardDescription className=" pt-4">
                  Complete access to all Cambridge materials
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-sm text-muted-foreground">
                  <li>• 76 complete practice tests</li>
                  <li>• Advanced highlighting & notes</li>
                  <li>• Progress tracking</li>
                  <li>• Unlimited AI feedback</li>
                </ul>
                <Button className="w-full mt-6 bg-gradient-primary hover:opacity-90">
                  Upgrade to Premium
                </Button>
              </CardContent>
            </Card>

            <Card className="card-academic hover-lift">
              <CardHeader>
                <CardTitle>Study Materials</CardTitle>
                <CardDescription className=" pt-4">
                  Additional resources for comprehensive preparation
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-sm text-muted-foreground">
                  <li>• Vocabulary builder</li>
                  <li>• Grammar exercises</li>
                  <li>• Speaking topics database</li>
                  <li>• Band score guidelines</li>
                </ul>
                <Button className="w-full mt-6" variant="outline">
                  Explore Resources
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Pricing;
{
  /* Cambridge Materials Section */
}
<section className="py-20 px-4 bg-gradient-card">
  <div className="max-w-7xl mx-auto">
    <div className="text-center mb-16">
      <h2 className="text-4xl font-bold mb-6">Cambridge Practice Materials</h2>
      <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
        Access authentic Cambridge IELTS books 1-19 with interactive features
      </p>
    </div>

    <div className="grid md:grid-cols-3 gap-8">
      <Card className="card-academic hover-lift">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Free Access</CardTitle>
            <Badge>Books 1-5</Badge>
          </div>
          <CardDescription>
            Start your preparation with the first 5 Cambridge books
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li>• 20 complete practice tests</li>
            <li>• Basic highlighting features</li>
            <li>• Standard timer functionality</li>
          </ul>
          <Button className="w-full mt-6" variant="outline">
            Start Free Practice
          </Button>
        </CardContent>
      </Card>

      <Card className="card-academic hover-lift border-primary/20 shadow-glow">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Premium Access</CardTitle>
            <Badge className="bg-gradient-primary text-white">Books 1-19</Badge>
          </div>
          <CardDescription>
            Complete access to all Cambridge materials
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li>• 76 complete practice tests</li>
            <li>• Advanced highlighting & notes</li>
            <li>• Progress tracking</li>
            <li>• Unlimited AI feedback</li>
          </ul>
          <Button className="w-full mt-6 bg-gradient-primary hover:opacity-90">
            Upgrade to Premium
          </Button>
        </CardContent>
      </Card>

      <Card className="card-academic hover-lift">
        <CardHeader>
          <CardTitle>Study Materials</CardTitle>
          <CardDescription>
            Additional resources for comprehensive preparation
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li>• Vocabulary builder</li>
            <li>• Grammar exercises</li>
            <li>• Speaking topics database</li>
            <li>• Band score guidelines</li>
          </ul>
          <Button className="w-full mt-6" variant="outline">
            Explore Resources
          </Button>
        </CardContent>
      </Card>
    </div>
  </div>
</section>;
