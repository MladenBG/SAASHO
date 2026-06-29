import { redirect } from 'next/navigation';

export const revalidate = 0;

export default async function DashboardOverview() {
  redirect('/dashboard/builder');
}
