import { UserIcon } from "@sanity/icons";
import { defineField, defineType } from "sanity";

export const customerType = defineType({
  name: "customer",
  title: "Customer",
  type: "document",
  icon: UserIcon,
  fields: [
    defineField({
      name: "clerkUserId",
      title: "Account ID",
      type: "string",
      readOnly: true,
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "name",
      title: "Name",
      type: "string",
      readOnly: true,
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "email",
      title: "Email address",
      type: "email",
      readOnly: true,
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "emailVerified",
      title: "Email verified",
      type: "boolean",
      readOnly: true,
      initialValue: false,
    }),
    defineField({
      name: "createdAt",
      title: "Account created",
      type: "datetime",
      readOnly: true,
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "lastSignedInAt",
      title: "Last signed in",
      type: "datetime",
      readOnly: true,
      validation: (rule) => rule.required(),
    }),
  ],
  preview: {
    select: {
      title: "name",
      subtitle: "email",
      emailVerified: "emailVerified",
    },
    prepare({ title, subtitle, emailVerified }) {
      return {
        title: title ?? "Customer",
        subtitle: `${subtitle ?? ""}${emailVerified ? " · Verified" : ""}`,
      };
    },
  },
});
