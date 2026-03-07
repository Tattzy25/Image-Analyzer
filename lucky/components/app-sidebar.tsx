"use client";

import * as React from "react";
import {
  IconChartBar,
  IconDashboard,
  IconDatabase,
  IconFileAi,
  IconHelp,
  IconInnerShadowTop,
  IconSearch,
  IconSettings,
  IconCode,
  IconBuildingStore,
  IconBrush,
  IconPhoto,
  IconPlugConnected,
} from "@tabler/icons-react";

import { NavMain } from "@/components/nav-main";
import { NavSecondary } from "@/components/nav-secondary";
import { NavUser } from "@/components/nav-user";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";

const data = {
  user: {
    name: "TaTTTy Admin",
    email: "admin@tattty.com",
    avatar: "",
  },
  navMain: [
    {
      title: "Command Center",
      url: "/dashboard",
      icon: IconDashboard,
    },
    {
      title: "Widgets Control",
      url: "/embedded",
      icon: IconCode,
    },
    {
      title: "Shopify Bridge",
      url: "/testshop",
      icon: IconBuildingStore,
    },
    {
      title: "Database Ops",
      url: "/Database-Ops",
      icon: IconDatabase,
    },
    {
      title: "Gallery Manager",
      url: "/GalleryManager",
      icon: IconPhoto,
    },
    {
      title: "Generations Log",
      url: "/metadata",
      icon: IconBrush,
    },
    {
      title: "Analytics",
      url: "/indexed",
      icon: IconChartBar,
    },
    {
      title: "System Config",
      url: "/workflow",
      icon: IconSettings,
    },
  ],
  navSecondary: [
    {
      title: "Settings",
      url: "/settings",
      icon: IconSettings,
    },
    {
      title: "Connections",
      url: "/embedded",
      icon: IconPlugConnected,
    },
    {
      title: "Get Help",
      url: "#",
      icon: IconHelp,
    },
    {
      title: "Search",
      url: "#",
      icon: IconSearch,
    },
  ],
};

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  return (
    <Sidebar collapsible="offcanvas" {...props}>
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              asChild
              className="data-[slot=sidebar-menu-button]:p-1.5!"
            >
              <a href="/dashboard">
                <IconInnerShadowTop className="size-5!" />
                <span className="text-base font-semibold">
                  TaTTTy Control Room
                </span>
              </a>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        <NavMain items={data.navMain} />
        <NavSecondary items={data.navSecondary} className="mt-auto" />
      </SidebarContent>
      <SidebarFooter>
        <NavUser user={data.user} />
      </SidebarFooter>
    </Sidebar>
  );
}
