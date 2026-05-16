"use client"

import { useRole } from "@/lib/useRole"
import AdminHomePage from "./adminpage"
import EmployeeHomePage from "./employeepage"


const Page = () => {
  const { isAdmin } = useRole()
  return isAdmin ? <AdminHomePage /> : <EmployeeHomePage />
}

export default Page