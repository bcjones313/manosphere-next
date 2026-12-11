"use client";

import { useMemo, useState } from "react";

import { NewsletterSubscriberActions } from "@/components/NewsletterSubscriberActions";

type Subscriber = {
  id: string;
  email: string;
  active: boolean;
  createdAt: string;
};

type NewsletterSubscriberTableProps = {
  subscribers: Subscriber[];
};

export function NewsletterSubscriberTable({
  subscribers,
}: NewsletterSubscriberTableProps) {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<
    "ALL" | "ACTIVE" | "INACTIVE"
  >("ALL");

  const filteredSubscribers = useMemo(() => {
    const query = search.trim().toLowerCase();

    return subscribers.filter((subscriber) => {
      const matchesSearch =
        !query ||
        subscriber.email
          .toLowerCase()
          .includes(query);

      const matchesStatus =
        status === "ALL" ||
        (status === "ACTIVE" &&
          subscriber.active) ||
        (status === "INACTIVE" &&
          !subscriber.active);

      return matchesSearch && matchesStatus;
    });
  }, [subscribers, search, status]);

  return (
    <>
      <div className="newsletter-filter-bar">
        <input
          type="search"
          value={search}
          onChange={(event) =>
            setSearch(event.target.value)
          }
          placeholder="Search subscriber email..."
          aria-label="Search subscribers"
        />

        <select
          value={status}
          onChange={(event) =>
            setStatus(
              event.target.value as
                | "ALL"
                | "ACTIVE"
                | "INACTIVE"
            )
          }
          aria-label="Filter subscriber status"
        >
          <option value="ALL">
            All Subscribers
          </option>

          <option value="ACTIVE">
            Active
          </option>

          <option value="INACTIVE">
            Inactive
          </option>
        </select>

        <span className="newsletter-filter-count">
          {filteredSubscribers.length} result
          {filteredSubscribers.length === 1
            ? ""
            : "s"}
        </span>
      </div>

      <div className="newsletter-admin-table-wrap">
        <table className="newsletter-admin-table">
          <thead>
            <tr>
              <th>Email</th>
              <th>Status</th>
              <th>Joined</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>
            {filteredSubscribers.length > 0 ? (
              filteredSubscribers.map(
                (subscriber) => (
                  <tr key={subscriber.id}>
                    <td>
                      {subscriber.email}
                    </td>

                    <td>
                      <span
                        className={
                          subscriber.active
                            ? "subscriber-status active"
                            : "subscriber-status inactive"
                        }
                      >
                        {subscriber.active
                          ? "Active"
                          : "Inactive"}
                      </span>
                    </td>

                    <td>
                      {new Date(
                        subscriber.createdAt
                      ).toLocaleDateString(
                        "en-US",
                        {
                          year: "numeric",
                          month: "short",
                          day: "numeric",
                        }
                      )}
                    </td>

                    <td>
                      <NewsletterSubscriberActions
                        subscriberId={
                          subscriber.id
                        }
                        active={
                          subscriber.active
                        }
                      />
                    </td>
                  </tr>
                )
              )
            ) : (
              <tr>
                <td
                  colSpan={4}
                  className="newsletter-no-results"
                >
                  No subscribers match your
                  search.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </>
  );
}