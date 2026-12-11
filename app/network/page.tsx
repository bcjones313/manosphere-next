import { redirect } from "next/navigation";

import { ConnectionRequestActions } from "@/components/ConnectionRequestActions";
import { NetworkMemberActions } from "@/components/NetworkMemberActions";
import { getCurrentUser } from "@/lib/currentUser";
import { prisma } from "@/lib/prisma";

export default async function NetworkPage() {
  const currentUser = await getCurrentUser();

  if (!currentUser) {
    redirect("/login");
  }

  if (!currentUser.user.emailVerified) {
    redirect("/account");
  }

  const userId = currentUser.user.id;

  const [connections, blocks, members] =
    await Promise.all([
      prisma.connection.findMany({
        where: {
          OR: [
            {
              requesterId: userId,
            },
            {
              addresseeId: userId,
            },
          ],
        },
        include: {
          requester: {
            select: {
              id: true,
              name: true,
              role: true,
              bio: true,
            },
          },
          addressee: {
            select: {
              id: true,
              name: true,
              role: true,
              bio: true,
            },
          },
        },
        orderBy: {
          updatedAt: "desc",
        },
      }),

      prisma.block.findMany({
        where: {
          OR: [
            {
              blockerId: userId,
            },
            {
              blockedId: userId,
            },
          ],
        },
      }),

      prisma.user.findMany({
        where: {
          id: {
            not: userId,
          },
        },
        select: {
          id: true,
          name: true,
          role: true,
          bio: true,
        },
        orderBy: {
          createdAt: "desc",
        },
        take: 100,
      }),
    ]);

  const incomingRequests =
    connections.filter(
      (connection) =>
        connection.status === "PENDING" &&
        connection.addresseeId === userId
    );

  const acceptedConnections =
    connections.filter(
      (connection) =>
        connection.status === "ACCEPTED"
    );

  const blockedByMe = new Set(
    blocks
      .filter(
        (block) =>
          block.blockerId === userId
      )
      .map(
        (block) => block.blockedId
      )
  );

  const blockedMe = new Set(
    blocks
      .filter(
        (block) =>
          block.blockedId === userId
      )
      .map(
        (block) => block.blockerId
      )
  );

  const relationshipMap = new Map<
    string,
    (typeof connections)[number]
  >();

  for (const connection of connections) {
    const otherUserId =
      connection.requesterId === userId
        ? connection.addresseeId
        : connection.requesterId;

    relationshipMap.set(
      otherUserId,
      connection
    );
  }

  const visibleMembers = members.filter(
    (member) =>
      !blockedMe.has(member.id)
  );

  return (
    <section className="network-page">
      <div className="wrap">
        <div className="eyebrow">
          Community
        </div>

        <h1 className="page-title">
          My Network
        </h1>

        <p className="admin-page-description">
          Build connections with members of
          The Manosphere community.
        </p>

        <div className="network-summary">
          <div>
            <strong>
              {acceptedConnections.length}
            </strong>
            <span>Connections</span>
          </div>

          <div>
            <strong>
              {incomingRequests.length}
            </strong>
            <span>Requests</span>
          </div>
        </div>

        {incomingRequests.length > 0 && (
          <section className="network-section">
            <div className="eyebrow">
              Connection Requests
            </div>

            <div className="network-grid">
              {incomingRequests.map(
                (connection) => (
                  <div
                    className="network-card"
                    key={connection.id}
                  >
                    <h3>
                      {connection.requester
                        .name || "Member"}
                    </h3>

                    <span>
                      {
                        connection.requester
                          .role
                      }
                    </span>

                    {connection.requester
                      .bio && (
                      <p>
                        {
                          connection.requester
                            .bio
                        }
                      </p>
                    )}

                    <ConnectionRequestActions
                      connectionId={
                        connection.id
                      }
                    />
                  </div>
                )
              )}
            </div>
          </section>
        )}

        <section className="network-section">
          <div className="eyebrow">
            My Connections
          </div>

          {acceptedConnections.length >
          0 ? (
            <div className="network-grid">
              {acceptedConnections.map(
                (connection) => {
                  const person =
                    connection.requesterId ===
                    userId
                      ? connection.addressee
                      : connection.requester;

                  return (
                    <div
                      className="network-card"
                      key={connection.id}
                    >
                      <h3>
                        {person.name ||
                          "Member"}
                      </h3>

                      <span>
                        {person.role}
                      </span>

                      {person.bio && (
                        <p>
                          {person.bio}
                        </p>
                      )}

                      <NetworkMemberActions
                        targetUserId={
                          person.id
                        }
                        connectionId={
                          connection.id
                        }
                        connectionStatus="ACCEPTED"
                      />
                    </div>
                  );
                }
              )}
            </div>
          ) : (
            <div className="empty-state">
              <p>
                You have no connections yet.
              </p>
            </div>
          )}
        </section>

        <section className="network-section">
          <div className="eyebrow">
            Member Directory
          </div>

          <div className="network-grid">
            {visibleMembers.map((member) => {
              const relationship =
                relationshipMap.get(
                  member.id
                );

              const direction =
                relationship?.requesterId ===
                userId
                  ? "OUTGOING"
                  : relationship
                    ? "INCOMING"
                    : null;

              return (
                <div
                  className="network-card"
                  key={member.id}
                >
                  <h3>
                    {member.name ||
                      "Member"}
                  </h3>

                  <span>{member.role}</span>

                  {member.bio && (
                    <p>{member.bio}</p>
                  )}

                  <NetworkMemberActions
                    targetUserId={
                      member.id
                    }
                    connectionId={
                      relationship?.id
                    }
                    connectionStatus={
                      relationship?.status
                    }
                    requestDirection={
                      direction
                    }
                    blockedByMe={blockedByMe.has(
                      member.id
                    )}
                  />
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </section>
  );
}