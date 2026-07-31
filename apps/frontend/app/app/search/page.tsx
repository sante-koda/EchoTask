"use client";

import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { PageContainer } from "@/components/layout/PageContainer";
import { SearchBar } from "@/components/search/SearchBar";
import { SearchFilters } from "@/components/search/SearchFilters";
import { SearchResults } from "@/components/search/SearchResults";
import { search } from "@/services/search.service";

export default function SearchPage() {
  const [query, setQuery] = useState("");
  const [submittedQuery, setSubmittedQuery] = useState("");
  const [type, setType] = useState("all");
  const [date, setDate] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);

  const hasFilters = type !== "all" || date !== "" || status !== "";

  const searchQuery = useQuery({
    queryKey: ["search", submittedQuery, type, date, status, page],
    queryFn: () =>
      search({ q: submittedQuery, type, date, status, page }),
    enabled: submittedQuery.trim().length > 0,
  });

  const handleSubmit = () => {
    setPage(1);
    setSubmittedQuery(query.trim());
  };

  const handleTypeChange = (value: string) => {
    setType(value);
    setPage(1);
  };

  const handleDateChange = (value: string) => {
    setDate(value);
    setPage(1);
  };

  const handleStatusChange = (value: string) => {
    setStatus(value);
    setPage(1);
  };

  return (
    <PageContainer>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-text-heading">Search</h1>
          <p className="mt-1 text-sm text-text-muted">
            Find meetings, tasks, decisions, risks, and questions across your workspace.
          </p>
        </div>

        <SearchBar
          value={query}
          onChange={setQuery}
          onSubmit={handleSubmit}
          isLoading={searchQuery.isFetching}
        />

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[220px_1fr]">
          <SearchFilters
            type={type}
            date={date}
            status={status}
            onTypeChange={handleTypeChange}
            onDateChange={handleDateChange}
            onStatusChange={handleStatusChange}
          />

          <SearchResults
            query={submittedQuery}
            results={searchQuery.data?.results ?? []}
            total={searchQuery.data?.total ?? 0}
            isLoading={searchQuery.isFetching}
            isError={searchQuery.isError}
            page={page}
            totalPages={searchQuery.data?.total_pages ?? 1}
            onLoadMore={() => setPage((p) => p + 1)}
          />
        </div>
      </div>
    </PageContainer>
  );
}
