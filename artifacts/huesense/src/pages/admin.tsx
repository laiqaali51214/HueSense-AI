import { useGetAdminStats, getGetAdminStatsQueryKey, useListAdminUsers, getListAdminUsersQueryKey } from "@workspace/api-client-react";
import { format } from "date-fns";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Users, BarChart3, Palette, ShieldAlert } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export default function AdminDashboard() {
  const { data: stats, isLoading: isLoadingStats } = useGetAdminStats({
    query: { queryKey: getGetAdminStatsQueryKey() }
  });

  const { data: usersData, isLoading: isLoadingUsers } = useListAdminUsers(
    { limit: 20 },
    { query: { queryKey: getListAdminUsersQueryKey({ limit: 20 }) } }
  );

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-12">
      <div>
        <div className="inline-flex items-center gap-2 bg-destructive/10 text-destructive px-3 py-1 rounded-full text-sm font-medium mb-4">
          <ShieldAlert className="w-4 h-4" /> Admin Access
        </div>
        <h1 className="text-3xl font-serif font-bold tracking-tight">Platform Overview</h1>
        <p className="text-muted-foreground mt-1">System statistics and user management</p>
      </div>

      {isLoadingStats ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map(i => (
            <Skeleton key={i} className="h-32 w-full" />
          ))}
        </div>
      ) : stats ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Total Users</CardTitle>
              <Users className="w-4 h-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{stats.totalUsers}</div>
              <p className="text-xs text-muted-foreground mt-1">
                +{stats.recentUsers} in last 7 days
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Analyses Run</CardTitle>
              <BarChart3 className="w-4 h-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{stats.totalAnalyses}</div>
              <p className="text-xs text-muted-foreground mt-1">
                +{stats.recentAnalyses} in last 7 days
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Saved Palettes</CardTitle>
              <Palette className="w-4 h-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{stats.totalPalettes}</div>
            </CardContent>
          </Card>
          <Card className="bg-primary/5 border-primary/20">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-primary">Top Season</CardTitle>
              <SparklesIcon className="w-4 h-4 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-serif font-bold text-foreground">
                {stats.seasonBreakdown && stats.seasonBreakdown.length > 0 
                  ? stats.seasonBreakdown.reduce((a, b) => a.count > b.count ? a : b).season
                  : "N/A"}
              </div>
            </CardContent>
          </Card>
        </div>
      ) : null}

      <div className="grid md:grid-cols-2 gap-8">
        <Card>
          <CardHeader>
            <CardTitle>Season Distribution</CardTitle>
            <CardDescription>Breakdown of all analyses by season type</CardDescription>
          </CardHeader>
          <CardContent>
            {isLoadingStats ? (
              <Skeleton className="h-48 w-full" />
            ) : (
              <div className="space-y-4">
                {stats?.seasonBreakdown.map((item, i) => (
                  <div key={i} className="flex items-center">
                    <div className="w-32 text-sm font-medium">{item.season}</div>
                    <div className="flex-1 h-3 bg-muted rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-primary rounded-full" 
                        style={{ width: `${(item.count / Math.max(1, stats.totalAnalyses)) * 100}%` }}
                      />
                    </div>
                    <div className="w-12 text-right text-sm text-muted-foreground">{item.count}</div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader>
            <CardTitle>Undertone Distribution</CardTitle>
            <CardDescription>Breakdown of all analyses by undertone</CardDescription>
          </CardHeader>
          <CardContent>
            {isLoadingStats ? (
              <Skeleton className="h-48 w-full" />
            ) : (
              <div className="space-y-4">
                {stats?.undertoneBreakdown.map((item, i) => (
                  <div key={i} className="flex items-center">
                    <div className="w-32 text-sm font-medium capitalize">{item.undertone}</div>
                    <div className="flex-1 h-3 bg-muted rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-secondary-foreground rounded-full" 
                        style={{ width: `${(item.count / Math.max(1, stats.totalAnalyses)) * 100}%` }}
                      />
                    </div>
                    <div className="w-12 text-right text-sm text-muted-foreground">{item.count}</div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Recent Users</CardTitle>
          <CardDescription>Latest registered accounts on the platform</CardDescription>
        </CardHeader>
        <CardContent>
          {isLoadingUsers ? (
            <Skeleton className="h-64 w-full" />
          ) : usersData?.users ? (
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>User</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Joined</TableHead>
                    <TableHead className="text-right">Analyses</TableHead>
                    <TableHead className="text-right">Palettes</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {usersData.users.map((user) => (
                    <TableRow key={user.id}>
                      <TableCell className="font-medium">
                        <div className="flex items-center gap-2">
                          {user.name}
                          {user.role === 'admin' && <Badge variant="outline" className="text-[10px] h-5">Admin</Badge>}
                        </div>
                      </TableCell>
                      <TableCell className="text-muted-foreground">{user.email}</TableCell>
                      <TableCell>{format(new Date(user.createdAt), "MMM d, yyyy")}</TableCell>
                      <TableCell className="text-right font-mono">{user.totalAnalyses}</TableCell>
                      <TableCell className="text-right font-mono">{user.totalPalettes}</TableCell>
                    </TableRow>
                  ))}
                  {usersData.users.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={5} className="text-center py-6 text-muted-foreground">
                        No users found
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          ) : null}
        </CardContent>
      </Card>
    </div>
  );
}

// Separate import so we don't conflict with other Sparkles imports if any
import { Sparkles as SparklesIcon } from "lucide-react";