"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { ArrowLeft, ArrowRight, Database, Trash2 } from "lucide-react";
import { oracleToPostgres, postgresToOracle } from "@/lib/sql-converter";
import { useToast } from "@/hooks/use-toast";

export default function Home() {
  const [oracleSql, setOracleSql] = useState("");
  const [postgresSql, setPostgresSql] = useState("");
  const { toast } = useToast();

  const handleOracleToPostgres = () => {
    if (!oracleSql.trim()) {
      toast({
        title: "Input is empty",
        description: "Please enter an Oracle SQL query to convert.",
        variant: "destructive",
      });
      return;
    }
    try {
      const converted = oracleToPostgres(oracleSql);
      setPostgresSql(converted);
      toast({
        title: "Conversion Successful",
        description: "Oracle SQL converted to PostgreSQL.",
      });
    } catch (error) {
       toast({
        title: "Conversion Error",
        description: "Could not convert the Oracle SQL query.",
        variant: "destructive",
      });
    }
  };

  const handlePostgresToOracle = () => {
    if (!postgresSql.trim()) {
      toast({
        title: "Input is empty",
        description: "Please enter a PostgreSQL query to convert.",
        variant: "destructive",
      });
      return;
    }
    try {
      const converted = postgresToOracle(postgresSql);
      setOracleSql(converted);
       toast({
        title: "Conversion Successful",
        description: "PostgreSQL converted to Oracle SQL.",
      });
    } catch (error) {
       toast({
        title: "Conversion Error",
        description: "Could not convert the PostgreSQL query.",
        variant: "destructive",
      });
    }
  };

  return (
    <main className="min-h-screen w-full p-4 sm:p-6 lg:p-8 transition-colors duration-300">
      <div className="max-w-7xl mx-auto">
        <header className="text-center mb-10">
          <h1 className="text-4xl font-headline font-bold text-primary tracking-tight sm:text-5xl">
            DB-Convert
          </h1>
          <p className="mt-3 text-lg text-muted-foreground max-w-2xl mx-auto">
            A simple, rule-based tool to convert SQL queries between Oracle and
            PostgreSQL syntax.
          </p>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8 items-start">
          {/* Oracle Panel */}
          <Card className="w-full shadow-lg transition-all duration-300 hover:shadow-2xl">
            <CardHeader>
              <CardTitle className="flex items-center gap-3">
                <Database className="text-primary h-6 w-6" />
                <span className="font-headline">Oracle SQL</span>
              </CardTitle>
              <CardDescription>
                Enter your Oracle SQL query to convert.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Textarea
                placeholder="e.g., SELECT SYSDATE, NVL(first_name, 'N/A') FROM employees WHERE rownum <= 10;"
                className="h-72 font-code text-sm resize-y bg-card focus:bg-background transition-colors duration-300"
                value={oracleSql}
                onChange={(e) => setOracleSql(e.target.value)}
                aria-label="Oracle SQL Input"
              />
            </CardContent>
            <CardFooter className="flex justify-between items-center">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setOracleSql("")}
                aria-label="Clear Oracle SQL Input"
              >
                <Trash2 className="h-5 w-5 text-muted-foreground hover:text-destructive" />
              </Button>
              <Button onClick={handleOracleToPostgres}>
                Convert to PostgreSQL
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </CardFooter>
          </Card>

          {/* PostgreSQL Panel */}
          <Card className="w-full shadow-lg transition-all duration-300 hover:shadow-2xl">
            <CardHeader>
              <CardTitle className="flex items-center gap-3">
                <Database className="text-primary dark:text-foreground h-6 w-6" />
                <span className="font-headline">PostgreSQL</span>
              </CardTitle>
              <CardDescription>
                Resulting query or enter a PostgreSQL query to convert.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Textarea
                placeholder="e.g., SELECT CURRENT_TIMESTAMP, COALESCE(first_name, 'N/A') FROM employees LIMIT 10;"
                className="h-72 font-code text-sm resize-y bg-card focus:bg-background transition-colors duration-300"
                value={postgresSql}
                onChange={(e) => setPostgresSql(e.target.value)}
                aria-label="PostgreSQL Input"
              />
            </CardContent>
            <CardFooter className="flex justify-between items-center">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setPostgresSql("")}
                aria-label="Clear PostgreSQL Input"
              >
                <Trash2 className="h-5 w-5 text-muted-foreground hover:text-destructive" />
              </Button>
              <Button onClick={handlePostgresToOracle} variant="secondary">
                <ArrowLeft className="mr-2 h-5 w-5" />
                Convert to Oracle
              </Button>
            </CardFooter>
          </Card>
        </div>
        <footer className="text-center mt-12 text-sm text-muted-foreground">
          <p>&copy; {new Date().getFullYear()} DB-Convert. All Rights Reserved.</p>
          <p className="mt-1">Note: This is a demonstrative tool with limited conversion rules. Not for production use.</p>
        </footer>
      </div>
    </main>
  );
}
