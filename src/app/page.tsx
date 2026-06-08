import { redirect } from "next/navigation";
import { auth } from "@clerk/nextjs/server";
async function HomePage() {
  const { userId } = await auth();
  if(userId){
    redirect("/projects")
  }
  else{
    redirect("/sign-in")
  }
}

export default HomePage
