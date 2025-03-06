import { UserCollection } from "@/mongo-collections/User";
import { getKindeServerSession } from "@kinde-oss/kinde-auth-nextjs/server";
import { Db } from "mongodb";
import { redirect } from "next/navigation";
import { NextResponse } from "next/server";

export async function userIsAuthenticated () {
  const { isAuthenticated } = getKindeServerSession();
  const userIsAuthenticated = await isAuthenticated();
  return userIsAuthenticated;
}

export async function ensureUserIsAuthenticatedForPage ({ dbConnection }: { dbConnection: Db }) {
  const { getUser } = getKindeServerSession();
  const kindeUSer = await getUser();
  if (!kindeUSer) {
    return redirect("/");
  }
  const userCollection = new UserCollection({ dbConnection });
  let user = await userCollection.findOne({ "authMethod.kindeId": kindeUSer.id });
  if (!user) {
    user = await userCollection.insertOne({
      givenName: kindeUSer.given_name || '',
      familyName: kindeUSer.family_name || '',
      email: kindeUSer.email || '',
      profilePictureUrl: kindeUSer.picture || '',
      authMethod: {
        type: 'kinde',
        kindeId: kindeUSer.id
      }
    });
  }
  return { user }
}

export async function getUserAuthStatusForAPI ({ dbConnection }: { dbConnection: Db }) {
  const { getUser } = getKindeServerSession();
  const kindeUSer = await getUser();
  if (!kindeUSer) {
    return {
      isAuthenticated: false,
      nextResponse: NextResponse.json({
        message: 'Invalid session'
      }, { status: 401 })
    };
  }
  const userCollection = new UserCollection({ dbConnection });
  const user = await userCollection.findOne({ "authMethod.kindeId": kindeUSer.id });
  return { isAuthenticated: !!user, user };
}