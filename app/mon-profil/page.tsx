import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { auth } from "../lib/auth";
import { prisma } from "../lib/prisma";
import EnableProfileButton from "./components/enable-profile-form";
import ProfileForm from "./components/profile-form";
import { EditModeProvider } from "./context/edit-mode-context";

export default function MyProfile() {
  return (
    <Suspense fallback={<p>Mon profil...</p>}>
      <ProfileContent />
    </Suspense>
  );
}

async function ProfileContent() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user) {
    redirect("/connexion");
  }

  const user = await prisma.user.findUnique({
    where: {
      id: session.user.id,
    },
    select: {
      firstname: true,
      lastname: true,
      name: true,
      email: true,
      phone: true,
      createdAt: true,
    },
  });

  if (!user) {
    redirect("/connexion");
  }

  return (
    <EditModeProvider>
      <main className="container mx-auto max-w-3xl px-4 py-8">
        <div className="flex justify-between">
          <h1 className="text-2xl font-bold">Mon profil</h1>
          <EnableProfileButton />
        </div>
        <p className="mt-2 text-base-content/60">
          Consultez vos informations personnelles.
        </p>

        <div className="card mt-6 border border-base-300 bg-base-100 shadow-sm">
          <div className="card-body">
            <ProfileForm user={user} />
          </div>
        </div>
      </main>
    </EditModeProvider>
  );
}
