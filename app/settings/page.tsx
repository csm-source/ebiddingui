"use client";

import { useState } from "react";
import { useStore } from "@/lib/store";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { 
  Settings, 
  Users, 
  Shield, 
  Bell, 
  Mail,
  Building2,
  FileText,
  Clock,
  Save,
  Plus,
  Pencil,
  Trash2,
  Key,
  Globe
} from "lucide-react";

export default function SettingsPage() {
  const { currentRole } = useStore();
  const [activeTab, setActiveTab] = useState("general");
  const [notifications, setNotifications] = useState({
    emailAlerts: true,
    tenderUpdates: true,
    bidSubmissions: true,
    approvalReminders: true,
    systemAlerts: false,
  });

  const [approvalMatrix, setApprovalMatrix] = useState([
    { id: 1, name: "Standard Tender", minValue: 0, maxValue: 10000000, levels: ["Procurement Manager", "Finance Director"] },
    { id: 2, name: "High Value Tender", minValue: 10000001, maxValue: 50000000, levels: ["Procurement Manager", "Finance Director", "CEO"] },
    { id: 3, name: "Strategic Tender", minValue: 50000001, maxValue: null, levels: ["Procurement Manager", "Finance Director", "CEO", "Board"] },
  ]);

  const users = [
    { id: 1, name: "Rajesh Kumar", email: "rajesh@lankaioc.lk", role: "CEO", status: "active", lastLogin: "2024-01-20" },
    { id: 2, name: "Priya Sharma", email: "priya@lankaioc.lk", role: "Procurement Manager", status: "active", lastLogin: "2024-01-20" },
    { id: 3, name: "Arun Perera", email: "arun@lankaioc.lk", role: "Finance Director", status: "active", lastLogin: "2024-01-19" },
    { id: 4, name: "Kamala De Silva", email: "kamala@lankaioc.lk", role: "Procurement Officer", status: "active", lastLogin: "2024-01-20" },
    { id: 5, name: "Nihal Fernando", email: "nihal@lankaioc.lk", role: "Department Head", status: "inactive", lastLogin: "2024-01-15" },
  ];

  const auditLogs = [
    { id: 1, action: "Tender Published", user: "Priya Sharma", timestamp: "2024-01-20 14:32:00", details: "TND-2024-001" },
    { id: 2, action: "Bid Submitted", user: "Vendor: Ceylon Petroleum", timestamp: "2024-01-20 13:15:00", details: "BID-2024-042" },
    { id: 3, action: "Approval Granted", user: "Rajesh Kumar", timestamp: "2024-01-20 11:45:00", details: "APR-2024-015" },
    { id: 4, action: "User Login", user: "Arun Perera", timestamp: "2024-01-20 09:00:00", details: "IP: 192.168.1.45" },
    { id: 5, action: "Settings Updated", user: "Priya Sharma", timestamp: "2024-01-19 16:30:00", details: "Notification preferences" },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">System Settings</h1>
          <p className="text-gray-500">Configure platform settings and preferences</p>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="general">
            <Settings className="h-4 w-4 mr-2" />
            General
          </TabsTrigger>
          <TabsTrigger value="users">
            <Users className="h-4 w-4 mr-2" />
            Users
          </TabsTrigger>
          <TabsTrigger value="approvals">
            <Shield className="h-4 w-4 mr-2" />
            Approval Matrix
          </TabsTrigger>
          <TabsTrigger value="notifications">
            <Bell className="h-4 w-4 mr-2" />
            Notifications
          </TabsTrigger>
          <TabsTrigger value="audit">
            <FileText className="h-4 w-4 mr-2" />
            Audit Logs
          </TabsTrigger>
        </TabsList>

        <TabsContent value="general" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Organization Details</CardTitle>
              <CardDescription>Basic information about your organization</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Organization Name</Label>
                  <Input defaultValue="Lanka IOC PLC" className="mt-2" />
                </div>
                <div>
                  <Label>Registration Number</Label>
                  <Input defaultValue="PV 12345" className="mt-2" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Primary Email</Label>
                  <Input defaultValue="procurement@lankaioc.lk" type="email" className="mt-2" />
                </div>
                <div>
                  <Label>Phone Number</Label>
                  <Input defaultValue="+94 11 2345678" className="mt-2" />
                </div>
              </div>
              <div>
                <Label>Address</Label>
                <Textarea 
                  defaultValue="Level 21, West Tower, World Trade Center, Colombo 01, Sri Lanka" 
                  className="mt-2" 
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>System Preferences</CardTitle>
              <CardDescription>Configure general system behavior</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Default Currency</Label>
                  <Select defaultValue="LKR">
                    <SelectTrigger className="mt-2">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="LKR">LKR - Sri Lankan Rupee</SelectItem>
                      <SelectItem value="USD">USD - US Dollar</SelectItem>
                      <SelectItem value="EUR">EUR - Euro</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Date Format</Label>
                  <Select defaultValue="dd/mm/yyyy">
                    <SelectTrigger className="mt-2">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="dd/mm/yyyy">DD/MM/YYYY</SelectItem>
                      <SelectItem value="mm/dd/yyyy">MM/DD/YYYY</SelectItem>
                      <SelectItem value="yyyy-mm-dd">YYYY-MM-DD</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Timezone</Label>
                  <Select defaultValue="asia_colombo">
                    <SelectTrigger className="mt-2">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="asia_colombo">Asia/Colombo (GMT+5:30)</SelectItem>
                      <SelectItem value="asia_kolkata">Asia/Kolkata (GMT+5:30)</SelectItem>
                      <SelectItem value="utc">UTC (GMT+0)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Fiscal Year Start</Label>
                  <Select defaultValue="april">
                    <SelectTrigger className="mt-2">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="january">January</SelectItem>
                      <SelectItem value="april">April</SelectItem>
                      <SelectItem value="july">July</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="flex items-center justify-between pt-4 border-t">
                <div>
                  <p className="font-medium">Auto-archive Completed Tenders</p>
                  <p className="text-sm text-gray-500">Automatically archive tenders 90 days after completion</p>
                </div>
                <Switch defaultChecked />
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">Two-Factor Authentication</p>
                  <p className="text-sm text-gray-500">Require 2FA for all users</p>
                </div>
                <Switch defaultChecked />
              </div>
            </CardContent>
          </Card>

          <div className="flex justify-end">
            <Button className="bg-emerald-600 hover:bg-emerald-700">
              <Save className="h-4 w-4 mr-2" />
              Save Changes
            </Button>
          </div>
        </TabsContent>

        <TabsContent value="users" className="space-y-6">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>User Management</CardTitle>
                  <CardDescription>Manage system users and their roles</CardDescription>
                </div>
                <Button className="bg-emerald-600 hover:bg-emerald-700">
                  <Plus className="h-4 w-4 mr-2" />
                  Add User
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Role</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Last Login</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {users.map(user => (
                    <TableRow key={user.id}>
                      <TableCell className="font-medium">{user.name}</TableCell>
                      <TableCell>{user.email}</TableCell>
                      <TableCell>
                        <Badge variant="outline">{user.role}</Badge>
                      </TableCell>
                      <TableCell>
                        <Badge className={
                          user.status === "active" 
                            ? "bg-emerald-100 text-emerald-700" 
                            : "bg-gray-100 text-gray-700"
                        }>
                          {user.status}
                        </Badge>
                      </TableCell>
                      <TableCell>{user.lastLogin}</TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Button variant="ghost" size="icon">
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="icon">
                            <Key className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="icon" className="text-red-600 hover:text-red-700">
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Role Permissions</CardTitle>
              <CardDescription>Configure permissions for each role</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Permission</TableHead>
                    <TableHead className="text-center">CEO</TableHead>
                    <TableHead className="text-center">Finance Director</TableHead>
                    <TableHead className="text-center">Procurement Manager</TableHead>
                    <TableHead className="text-center">Procurement Officer</TableHead>
                    <TableHead className="text-center">Vendor</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {[
                    { permission: "View Dashboard", roles: [true, true, true, true, true] },
                    { permission: "Create Tenders", roles: [true, false, true, true, false] },
                    { permission: "Approve Tenders", roles: [true, true, true, false, false] },
                    { permission: "Manage Vendors", roles: [true, false, true, true, false] },
                    { permission: "Submit Bids", roles: [false, false, false, false, true] },
                    { permission: "Evaluate Bids", roles: [true, true, true, true, false] },
                    { permission: "View Reports", roles: [true, true, true, true, false] },
                    { permission: "System Settings", roles: [true, false, true, false, false] },
                  ].map((item, index) => (
                    <TableRow key={index}>
                      <TableCell className="font-medium">{item.permission}</TableCell>
                      {item.roles.map((hasPermission, roleIndex) => (
                        <TableCell key={roleIndex} className="text-center">
                          <Switch checked={hasPermission} />
                        </TableCell>
                      ))}
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="approvals" className="space-y-6">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Approval Matrix Configuration</CardTitle>
                  <CardDescription>Define approval workflows based on tender value</CardDescription>
                </div>
                <Button className="bg-emerald-600 hover:bg-emerald-700">
                  <Plus className="h-4 w-4 mr-2" />
                  Add Rule
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Rule Name</TableHead>
                    <TableHead>Value Range (LKR)</TableHead>
                    <TableHead>Approval Levels</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {approvalMatrix.map(rule => (
                    <TableRow key={rule.id}>
                      <TableCell className="font-medium">{rule.name}</TableCell>
                      <TableCell>
                        {rule.minValue.toLocaleString()} - {rule.maxValue ? rule.maxValue.toLocaleString() : "Unlimited"}
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-wrap gap-1">
                          {rule.levels.map((level, index) => (
                            <Badge key={index} variant="outline" className="text-xs">
                              {index + 1}. {level}
                            </Badge>
                          ))}
                        </div>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Button variant="ghost" size="icon">
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="icon" className="text-red-600 hover:text-red-700">
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Workflow Settings</CardTitle>
              <CardDescription>Configure approval workflow behavior</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">Sequential Approval</p>
                  <p className="text-sm text-gray-500">Require approvals in order (Level 1 before Level 2)</p>
                </div>
                <Switch defaultChecked />
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">Auto-escalation</p>
                  <p className="text-sm text-gray-500">Escalate pending approvals after 48 hours</p>
                </div>
                <Switch defaultChecked />
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">Rejection Notification</p>
                  <p className="text-sm text-gray-500">Notify all stakeholders on rejection</p>
                </div>
                <Switch defaultChecked />
              </div>
              <div className="grid grid-cols-2 gap-4 pt-4 border-t">
                <div>
                  <Label>Approval Timeout (hours)</Label>
                  <Input type="number" defaultValue={48} className="mt-2" />
                </div>
                <div>
                  <Label>Maximum Approval Levels</Label>
                  <Input type="number" defaultValue={5} className="mt-2" />
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="notifications" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Email Notifications</CardTitle>
              <CardDescription>Configure when to receive email notifications</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-blue-100 rounded-lg">
                    <Mail className="h-5 w-5 text-blue-600" />
                  </div>
                  <div>
                    <p className="font-medium">Email Alerts</p>
                    <p className="text-sm text-gray-500">Receive notifications via email</p>
                  </div>
                </div>
                <Switch 
                  checked={notifications.emailAlerts}
                  onCheckedChange={(checked) => setNotifications(prev => ({ ...prev, emailAlerts: checked }))}
                />
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-emerald-100 rounded-lg">
                    <FileText className="h-5 w-5 text-emerald-600" />
                  </div>
                  <div>
                    <p className="font-medium">Tender Updates</p>
                    <p className="text-sm text-gray-500">New tenders and status changes</p>
                  </div>
                </div>
                <Switch 
                  checked={notifications.tenderUpdates}
                  onCheckedChange={(checked) => setNotifications(prev => ({ ...prev, tenderUpdates: checked }))}
                />
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-purple-100 rounded-lg">
                    <Building2 className="h-5 w-5 text-purple-600" />
                  </div>
                  <div>
                    <p className="font-medium">Bid Submissions</p>
                    <p className="text-sm text-gray-500">New bids and bid updates</p>
                  </div>
                </div>
                <Switch 
                  checked={notifications.bidSubmissions}
                  onCheckedChange={(checked) => setNotifications(prev => ({ ...prev, bidSubmissions: checked }))}
                />
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-amber-100 rounded-lg">
                    <Clock className="h-5 w-5 text-amber-600" />
                  </div>
                  <div>
                    <p className="font-medium">Approval Reminders</p>
                    <p className="text-sm text-gray-500">Pending approval notifications</p>
                  </div>
                </div>
                <Switch 
                  checked={notifications.approvalReminders}
                  onCheckedChange={(checked) => setNotifications(prev => ({ ...prev, approvalReminders: checked }))}
                />
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-red-100 rounded-lg">
                    <Bell className="h-5 w-5 text-red-600" />
                  </div>
                  <div>
                    <p className="font-medium">System Alerts</p>
                    <p className="text-sm text-gray-500">Critical system notifications</p>
                  </div>
                </div>
                <Switch 
                  checked={notifications.systemAlerts}
                  onCheckedChange={(checked) => setNotifications(prev => ({ ...prev, systemAlerts: checked }))}
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Notification Schedule</CardTitle>
              <CardDescription>Configure when notifications are sent</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Digest Frequency</Label>
                  <Select defaultValue="daily">
                    <SelectTrigger className="mt-2">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="realtime">Real-time</SelectItem>
                      <SelectItem value="hourly">Hourly</SelectItem>
                      <SelectItem value="daily">Daily</SelectItem>
                      <SelectItem value="weekly">Weekly</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Quiet Hours</Label>
                  <Select defaultValue="none">
                    <SelectTrigger className="mt-2">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">None</SelectItem>
                      <SelectItem value="night">10 PM - 8 AM</SelectItem>
                      <SelectItem value="weekend">Weekends</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="flex justify-end">
            <Button className="bg-emerald-600 hover:bg-emerald-700">
              <Save className="h-4 w-4 mr-2" />
              Save Preferences
            </Button>
          </div>
        </TabsContent>

        <TabsContent value="audit" className="space-y-6">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Audit Logs</CardTitle>
                  <CardDescription>System activity and user actions</CardDescription>
                </div>
                <Button variant="outline">
                  <Globe className="h-4 w-4 mr-2" />
                  Export Logs
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Action</TableHead>
                    <TableHead>User</TableHead>
                    <TableHead>Timestamp</TableHead>
                    <TableHead>Details</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {auditLogs.map(log => (
                    <TableRow key={log.id}>
                      <TableCell>
                        <Badge variant="outline">{log.action}</Badge>
                      </TableCell>
                      <TableCell className="font-medium">{log.user}</TableCell>
                      <TableCell className="text-gray-500">{log.timestamp}</TableCell>
                      <TableCell className="text-gray-500">{log.details}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Log Retention Settings</CardTitle>
              <CardDescription>Configure how long audit logs are kept</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Retention Period</Label>
                  <Select defaultValue="365">
                    <SelectTrigger className="mt-2">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="90">90 days</SelectItem>
                      <SelectItem value="180">180 days</SelectItem>
                      <SelectItem value="365">1 year</SelectItem>
                      <SelectItem value="730">2 years</SelectItem>
                      <SelectItem value="unlimited">Unlimited</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Archive Location</Label>
                  <Select defaultValue="cloud">
                    <SelectTrigger className="mt-2">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="cloud">Cloud Storage</SelectItem>
                      <SelectItem value="local">Local Server</SelectItem>
                      <SelectItem value="both">Both</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
