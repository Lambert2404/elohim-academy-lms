import type { LearningResource } from '../types/resource';

export const allResources: LearningResource[] = [
  {
    id: 'res-drive-ztm',
    title: 'Introduction to Networking for Cybersecurity and Network (Full 28-Lecture Video Series)',
    description: 'Complete 28-lecture high-definition video course and English subtitle collection hosted on Google Drive, covering foundational networking concepts, topologies, protocols, subnetting, and cybersecurity threat defense.',
    category: 'study-guide',
    moduleId: 1,
    source: 'Elohim Academy Course Repository (Google Drive)',
    accessUrl: 'https://drive.google.com/drive/folders/10pMbnZwOCaDoqImdtXMWCn59Fu7BMDOF',
    language: 'English',
    isFree: true,
    featured: true
  },
  {
    id: 'res-1',
    title: 'Elohim Academy: Networking Basics Comprehensive Study Guide (PDF)',
    description: 'Complete 120-page structured study guide covering all 17 course modules, addressing tables, and troubleshooting methodologies.',
    category: 'study-guide',
    moduleId: 1,
    source: 'Elohim Academy Academic Department',
    accessUrl: '#',
    downloadUrl: '#',
    fileSize: '4.8 MB',
    language: 'English',
    isFree: true,
    featured: true
  },
  {
    id: 'res-2',
    title: 'TCP/IP and OSI Layer Quick Reference Cheatsheet',
    description: 'High-resolution printable architectural diagram mapping the 7 OSI layers to the 4 TCP/IP layers with protocols, port numbers, and PDUs.',
    category: 'diagram',
    moduleId: 6,
    source: 'Elohim Academy Media Repository',
    accessUrl: '#',
    downloadUrl: '#',
    fileSize: '1.2 MB',
    language: 'English',
    isFree: true,
    featured: true
  },
  {
    id: 'res-3',
    title: 'Cisco Skills for All: Official Networking Basics Courseware',
    description: 'Free, legitimate official online learning modules and practice interactive activities provided by Cisco Networking Academy.',
    category: 'cisco-docs',
    moduleId: 1,
    source: 'Cisco Networking Academy',
    accessUrl: 'https://skillsforall.com',
    language: 'English',
    isFree: true,
    featured: true
  },
  {
    id: 'res-4',
    title: 'Essential Windows & Linux Network Command Reference Card',
    description: 'Comprehensive syntax reference and output interpretation guide for ipconfig, ping, tracert, arp -a, nslookup, and netstat.',
    category: 'command-reference',
    moduleId: 16,
    source: 'Elohim Academy Technical Faculty',
    accessUrl: '#',
    downloadUrl: '#',
    fileSize: '850 KB',
    language: 'English',
    isFree: true
  },
  {
    id: 'res-5',
    title: 'RFC 1918: Address Allocation for Private Internets',
    description: 'The official Internet Engineering Task Force (IETF) standard defining private IPv4 address spaces (10.0.0.0/8, 172.16.0.0/12, 192.168.0.0/16).',
    category: 'cisco-docs',
    moduleId: 8,
    source: 'Internet Engineering Task Force (IETF)',
    accessUrl: 'https://datatracker.ietf.org/doc/html/rfc1918',
    language: 'English',
    isFree: true
  },
  {
    id: 'res-6',
    title: 'Packet Tracer Lab Activity: Small Office Network Build (.pkt)',
    description: 'Downloadable Cisco Packet Tracer guided activity file mirroring Elohim Academy Lab 08 star topology deployment.',
    category: 'packet-tracer',
    moduleId: 13,
    source: 'Elohim Academy Simulation Team',
    accessUrl: '#',
    downloadUrl: '#',
    fileSize: '340 KB',
    language: 'English',
    isFree: true
  },
  {
    id: 'res-7',
    title: 'IPv4 Subnetting & CIDR Calculation Practice Question Bank',
    description: '50 practice subnetting questions with full step-by-step mathematical solutions and host range breakdowns.',
    category: 'practice-questions',
    moduleId: 9,
    source: 'Elohim Academy Assessment Board',
    accessUrl: '#',
    downloadUrl: '#',
    fileSize: '1.5 MB',
    language: 'English',
    isFree: true
  },
  {
    id: 'res-8',
    title: 'Wi-Fi 802.11 Standards & Frequency Channel Planning Guide',
    description: 'Practical deployment guide comparing 2.4 GHz, 5 GHz, and 6 GHz spectrum channels and WPA2/WPA3 security deployment.',
    category: 'pdf-notes',
    moduleId: 12,
    source: 'Elohim Academy Wireless Lab',
    accessUrl: '#',
    downloadUrl: '#',
    fileSize: '2.1 MB',
    language: 'English',
    isFree: true
  }
];
