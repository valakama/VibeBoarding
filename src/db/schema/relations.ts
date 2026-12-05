// Relations Drizzle pour l'API `db.query.<table>.findMany({ with: ... })`.
import { relations } from "drizzle-orm";

import { account, session, user } from "./auth";
import { notification, reminderLog } from "./comms";
import { cvDocument, objective, onboarding, profile, stage } from "./journey";
import {
  mission,
  missionFeedback,
  missionPrerequisite,
  missionSource,
  missionTag,
  tag,
} from "./missions";
import { person, team } from "./org";
import { calendarEvent, sourceConnection, sourceItem } from "./sources";


export const userRelations = relations(user, ({ one, many }) => ({
  sessions: many(session),
  accounts: many(account),
  notifications: many(notification),
  team: one(team, { fields: [user.teamId], references: [team.id] }),
  person: one(person, { fields: [user.personId], references: [person.id] }),
}));

export const sessionRelations = relations(session, ({ one }) => ({
  user: one(user, { fields: [session.userId], references: [user.id] }),
}));

export const accountRelations = relations(account, ({ one }) => ({
  user: one(user, { fields: [account.userId], references: [user.id] }),
}));

export const teamRelations = relations(team, ({ one, many }) => ({
  manager: one(user, { fields: [team.managerUserId], references: [user.id] }),
  people: many(person),
  objectives: many(objective),
  tags: many(tag),
  sourceConnections: many(sourceConnection),
  onboardings: many(onboarding),
}));

export const personRelations = relations(person, ({ one, many }) => ({
  team: one(team, { fields: [person.teamId], references: [team.id] }),
  manager: one(person, {
    fields: [person.managerPersonId],
    references: [person.id],
    relationName: "person_manager",
  }),
  reports: many(person, { relationName: "person_manager" }),
}));

export const onboardingRelations = relations(onboarding, ({ one, many }) => ({
  onboardee: one(user, {
    fields: [onboarding.onboardeeUserId],
    references: [user.id],
    relationName: "onboarding_onboardee",
  }),
  manager: one(user, {
    fields: [onboarding.managerUserId],
    references: [user.id],
    relationName: "onboarding_manager",
  }),
  team: one(team, { fields: [onboarding.teamId], references: [team.id] }),
  buddy: one(person, {
    fields: [onboarding.buddyPersonId],
    references: [person.id],
  }),
  profile: one(profile),
  cvDocuments: many(cvDocument),
  objectives: many(objective),
  stages: many(stage),
  missions: many(mission),
  feedbacks: many(missionFeedback),
  calendarEvents: many(calendarEvent),
  reminders: many(reminderLog),
}));

export const cvDocumentRelations = relations(cvDocument, ({ one }) => ({
  onboarding: one(onboarding, {
    fields: [cvDocument.onboardingId],
    references: [onboarding.id],
  }),
}));

export const profileRelations = relations(profile, ({ one }) => ({
  onboarding: one(onboarding, {
    fields: [profile.onboardingId],
    references: [onboarding.id],
  }),
}));

export const objectiveRelations = relations(objective, ({ one, many }) => ({
  team: one(team, { fields: [objective.teamId], references: [team.id] }),
  onboarding: one(onboarding, {
    fields: [objective.onboardingId],
    references: [onboarding.id],
  }),
  missions: many(mission),
}));

export const stageRelations = relations(stage, ({ one, many }) => ({
  onboarding: one(onboarding, {
    fields: [stage.onboardingId],
    references: [onboarding.id],
  }),
  missions: many(mission),
}));

export const missionRelations = relations(mission, ({ one, many }) => ({
  onboarding: one(onboarding, {
    fields: [mission.onboardingId],
    references: [onboarding.id],
  }),
  stage: one(stage, { fields: [mission.stageId], references: [stage.id] }),
  objective: one(objective, {
    fields: [mission.objectiveId],
    references: [objective.id],
  }),
  referent: one(person, {
    fields: [mission.referentPersonId],
    references: [person.id],
  }),
  prerequisites: many(missionPrerequisite, { relationName: "mission_prereq" }),
  dependents: many(missionPrerequisite, { relationName: "prereq_mission" }),
  tags: many(missionTag),
  sources: many(missionSource),
  feedback: one(missionFeedback),
  calendarEvents: many(calendarEvent),
}));

export const missionPrerequisiteRelations = relations(
  missionPrerequisite,
  ({ one }) => ({
    mission: one(mission, {
      fields: [missionPrerequisite.missionId],
      references: [mission.id],
      relationName: "mission_prereq",
    }),
    prerequisite: one(mission, {
      fields: [missionPrerequisite.prerequisiteMissionId],
      references: [mission.id],
      relationName: "prereq_mission",
    }),
  }),
);

export const tagRelations = relations(tag, ({ one, many }) => ({
  team: one(team, { fields: [tag.teamId], references: [team.id] }),
  missions: many(missionTag),
}));

export const missionTagRelations = relations(missionTag, ({ one }) => ({
  mission: one(mission, {
    fields: [missionTag.missionId],
    references: [mission.id],
  }),
  tag: one(tag, { fields: [missionTag.tagId], references: [tag.id] }),
}));

export const missionSourceRelations = relations(missionSource, ({ one }) => ({
  mission: one(mission, {
    fields: [missionSource.missionId],
    references: [mission.id],
  }),
  sourceItem: one(sourceItem, {
    fields: [missionSource.sourceItemId],
    references: [sourceItem.id],
  }),
}));

export const missionFeedbackRelations = relations(
  missionFeedback,
  ({ one }) => ({
    mission: one(mission, {
      fields: [missionFeedback.missionId],
      references: [mission.id],
    }),
    onboarding: one(onboarding, {
      fields: [missionFeedback.onboardingId],
      references: [onboarding.id],
    }),
  }),
);

export const sourceConnectionRelations = relations(
  sourceConnection,
  ({ one, many }) => ({
    team: one(team, {
      fields: [sourceConnection.teamId],
      references: [team.id],
    }),
    items: many(sourceItem),
  }),
);

export const sourceItemRelations = relations(sourceItem, ({ one, many }) => ({
  connection: one(sourceConnection, {
    fields: [sourceItem.connectionId],
    references: [sourceConnection.id],
  }),
  parent: one(sourceItem, {
    fields: [sourceItem.parentId],
    references: [sourceItem.id],
    relationName: "source_item_parent",
  }),
  children: many(sourceItem, { relationName: "source_item_parent" }),
  missions: many(missionSource),
}));

export const calendarEventRelations = relations(calendarEvent, ({ one }) => ({
  onboarding: one(onboarding, {
    fields: [calendarEvent.onboardingId],
    references: [onboarding.id],
  }),
  mission: one(mission, {
    fields: [calendarEvent.missionId],
    references: [mission.id],
  }),
}));

export const notificationRelations = relations(notification, ({ one }) => ({
  user: one(user, { fields: [notification.userId], references: [user.id] }),
}));

export const reminderLogRelations = relations(reminderLog, ({ one }) => ({
  onboarding: one(onboarding, {
    fields: [reminderLog.onboardingId],
    references: [onboarding.id],
  }),
  mission: one(mission, {
    fields: [reminderLog.missionId],
    references: [mission.id],
  }),
}));
