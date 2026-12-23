import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Linking } from 'react-native';
import { isWeb } from '../../utils/platform';

export const PRIVACY_POLICY_PATH = '/privacy-policy';

// Edit these two values before publishing.
const CONTACT_EMAIL = 'privacy@example.com';
const LAST_UPDATED = '23 December 2026';
const ORGANISATION = 'Geo Designs & Research (GDRPL)';

const SECTIONS = [
  {
    title: '1. Who the App is for',
    body: [
      'The App is for authorised employees, site administrators and system administrators of the organisation. Accounts are created by an administrator; there is no public sign-up. The App is not directed at children, and we do not knowingly collect data from anyone under 18.',
    ],
  },
  {
    title: '2. Information we collect',
    items: [
      ['Account information', 'Name, 10-digit mobile number, role (employee / admin) and a password. Passwords are stored only as a secure one-way hash (bcrypt), never in readable form. Used to create your account, sign you in and control what you can access.'],
      ['Selfie photos', 'A photo taken with the front camera when you check in and check out, used to verify that the right person marked attendance.'],
      ['Precise location', 'GPS latitude and longitude, taken only at the moment you tap check-in or check-out, used to verify you marked attendance at the assigned work location.'],
      ['Attendance records', 'Date, check-in and check-out times, working hours and the project you selected, used to keep attendance records and produce reports for your employer.'],
      ['Project assignments', 'Which projects or sites you are assigned to, so the App shows only the projects you may mark attendance for.'],
    ],
  },
  {
    title: 'What we do not collect',
    bullets: [
      'We do not track your location in the background. Location is read only when you actively check in or check out.',
      'We do not access your contacts, messages, call logs, files or photo gallery.',
      'We do not record audio. The microphone is never used.',
      'We do not use advertising, advertising IDs or third-party analytics or tracking SDKs.',
      'We do not collect payment or financial information.',
    ],
  },
  {
    title: '3. Device permissions',
    bullets: [
      'Camera: to take the attendance selfie at check-in and check-out.',
      'Location (precise and approximate): to record where you check in and check out. Used only while the App is open and in use.',
    ],
    body: [
      'You can deny or revoke these permissions at any time in your device settings. Without them you will not be able to mark attendance in the App.',
    ],
  },
  {
    title: '4. How we use your information',
    bullets: [
      'To sign you in and keep your session active.',
      'To record and verify your attendance (time, selfie and location).',
      'To let authorised administrators view, correct and export attendance reports (PDF or Excel) for payroll, project management and compliance.',
      'To manage employees, projects and holidays.',
      'To maintain the security and correct working of the service.',
    ],
    body: ['We do not sell your personal information, and we do not use it for advertising or profiling.'],
  },
  {
    title: '5. Who can see your information',
    bullets: [
      "Your employer's authorised administrators can see your attendance records, selfies, locations and project assignments, and can export reports that contain this information.",
      'Service providers that host and process data on our behalf, only to run the App: Cloudinary (selfie images), Neon PostgreSQL (account and attendance data), Render (App server) and Vercel (web version).',
      'Legal requirements: we may disclose information if required by law or by a valid request from a public authority.',
    ],
  },
  {
    title: '6. Data storage and security',
    bullets: [
      'All data sent between the App and our servers is encrypted in transit (HTTPS/TLS).',
      'Passwords are hashed with bcrypt. Sign-in uses expiring access tokens.',
      'On your device, the App stores only your sign-in token and basic profile (name, role) so you stay signed in. This is removed when you log out.',
      'Access to data is limited by role: employees see only their own records.',
    ],
    body: ['No method of transmission or storage is 100% secure, but we take reasonable measures to protect your information.'],
  },
  {
    title: '7. Data retention',
    body: [
      "We keep account and attendance data for as long as you are an active user, and afterwards for as long as your employer needs it for payroll, legal, audit or record-keeping purposes. When an administrator deletes an employee account, that employee's attendance records are deleted with it.",
    ],
  },
  {
    title: '8. Your rights and choices',
    bullets: [
      'Access and correction: you can view your attendance history in the App. Ask your administrator to correct any inaccurate details.',
      'Deletion: you can ask for your account and the data linked to it to be deleted (see below).',
      'Permissions: you can withdraw camera or location access at any time in your device settings.',
    ],
  },
  {
    title: 'How to request account and data deletion',
    body: [
      `To delete your account and its data, contact your organisation's administrator, or email ${CONTACT_EMAIL} with the subject "Account Deletion" and your registered mobile number. We will verify your request and delete your account, attendance records and selfie references within 30 days, unless the law requires us to keep some records for longer.`,
    ],
  },
  {
    title: "9. Children's privacy",
    body: ['The App is a workplace tool for adults. It is not intended for children under 18, and we do not knowingly collect their personal information.'],
  },
  {
    title: '10. Changes to this policy',
    body: ['We may update this Privacy Policy from time to time. Any change will be posted on this page with a new "Last updated" date. If you keep using the App after a change, you accept the updated policy.'],
  },
];

export default function PrivacyPolicyScreen({ navigation }) {
  const handleBack = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    } else {
      if (isWeb && typeof window !== 'undefined') {
        window.history.replaceState(null, '', '/');
      }
      navigation.replace('Login');
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={handleBack}>
          <Text style={styles.back}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Privacy Policy</Text>
        <Text style={styles.meta}>GDRPL Attendance · Last updated: {LAST_UPDATED}</Text>
      </View>

      <ScrollView style={styles.body} contentContainerStyle={styles.bodyContent}>
        <View style={styles.card}>
          <Text style={styles.paragraph}>
            This Privacy Policy explains how the GDRPL Attendance application (Android package
            com.geogroup.gdrplattendance, and its web version) ("the App", "we", "us") collects,
            uses, stores and shares information. The App is an internal workforce attendance tool
            provided by {ORGANISATION} to its employees and project sites so they can record
            check-in and check-out attendance. By using the App, you agree to the practices
            described here.
          </Text>

          {SECTIONS.map((section) => (
            <View key={section.title} style={styles.section}>
              <Text style={styles.sectionTitle}>{section.title}</Text>

              {section.items?.map(([label, text]) => (
                <View key={label} style={styles.item}>
                  <Text style={styles.itemLabel}>{label}</Text>
                  <Text style={styles.paragraph}>{text}</Text>
                </View>
              ))}

              {section.bullets?.map((text) => (
                <View key={text} style={styles.bulletRow}>
                  <Text style={styles.bulletDot}>•</Text>
                  <Text style={[styles.paragraph, styles.bulletText]}>{text}</Text>
                </View>
              ))}

              {section.body?.map((text) => (
                <Text key={text} style={styles.paragraph}>{text}</Text>
              ))}
            </View>
          ))}

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>11. Contact us</Text>
            <Text style={styles.paragraph}>
              If you have questions about this Privacy Policy, or want to exercise your rights, contact us:
            </Text>
            <Text style={styles.paragraph}>Organisation: {ORGANISATION}</Text>
            <Text style={styles.paragraph}>
              Email:{' '}
              <Text style={styles.link} onPress={() => Linking.openURL(`mailto:${CONTACT_EMAIL}`)}>
                {CONTACT_EMAIL}
              </Text>
            </Text>
          </View>
        </View>

        <Text style={styles.footer}>© 2026 {ORGANISATION}. All rights reserved.</Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f0f2ff' },
  header: {
    paddingHorizontal: 20,
    paddingTop: isWeb ? 20 : 50,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
  },
  back: { color: '#1a237e', fontSize: 16, marginBottom: 8 },
  title: { fontSize: 22, fontWeight: 'bold', color: '#1a237e' },
  meta: { fontSize: 13, color: '#5a6075', marginTop: 4 },
  body: { flex: 1 },
  bodyContent: { padding: 20, paddingBottom: 40 },
  card: {
    backgroundColor: '#fff',
    borderRadius: 14,
    padding: 20,
    borderWidth: 1,
    borderColor: '#dde1f3',
  },
  section: {
    marginTop: 18,
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: '#eef0f8',
  },
  sectionTitle: { fontSize: 17, fontWeight: 'bold', color: '#1a237e', marginBottom: 8 },
  paragraph: { fontSize: 15, lineHeight: 23, color: '#1f2333', marginBottom: 6 },
  item: { marginBottom: 8 },
  itemLabel: { fontSize: 15, fontWeight: '700', color: '#1f2333', marginBottom: 2 },
  bulletRow: { flexDirection: 'row', marginBottom: 2 },
  bulletDot: { fontSize: 15, lineHeight: 23, color: '#1a237e', width: 16 },
  bulletText: { flex: 1 },
  link: { color: '#1a237e', textDecorationLine: 'underline' },
  footer: { textAlign: 'center', color: '#5a6075', fontSize: 13, marginTop: 20 },
});
