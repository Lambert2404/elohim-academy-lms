export type PlaygroundLanguage = 'python' | 'java' | 'c' | 'cpp' | 'javascript' | 'php';

export interface PlaygroundTestCase {
  id: string;
  label: string;
  input: string;
  expectedOutput: string;
}

export interface PlaygroundExercise {
  id: string;
  language: PlaygroundLanguage;
  title: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  description: string;
  starterCode: string;
  testCases: PlaygroundTestCase[];
  isCustom?: boolean;
}

export interface SandboxBackendConfig {
  providerName: string;
  endpointUrl: string;
  timeoutMs: number;
}

const CUSTOM_EXERCISES_KEY = 'elohim_custom_playground_exercises_v1';
const SANDBOX_CONFIG_KEY = 'elohim_sandbox_config_v1';

export const PLAYGROUND_LANGUAGES: {
  id: PlaygroundLanguage;
  label: string;
  extension: string;
  runtimeLabel: string;
}[] = [
  { id: 'python', label: 'Python 3', extension: 'main.py', runtimeLabel: 'Python 3.11+' },
  { id: 'java', label: 'Java', extension: 'Main.java', runtimeLabel: 'OpenJDK 17+' },
  { id: 'c', label: 'C', extension: 'main.c', runtimeLabel: 'GCC C17' },
  { id: 'cpp', label: 'C++', extension: 'main.cpp', runtimeLabel: 'G++ C++20' },
  { id: 'javascript', label: 'JavaScript', extension: 'index.js', runtimeLabel: 'Node.js 20+' },
  { id: 'php', label: 'PHP', extension: 'index.php', runtimeLabel: 'PHP 8.2+' }
];

export const defaultPlaygroundExercises: PlaygroundExercise[] = [
  {
    id: 'ex-py-subnet',
    language: 'python',
    title: 'IPv4 Host Count & CIDR Validator',
    difficulty: 'Beginner',
    description: 'Use Python’s built-in ipaddress module to validate a CIDR block and compute usable IPv4 hosts.',
    starterCode: `import ipaddress

def inspect_subnet(cidr: str) -> None:
    network = ipaddress.ip_network(cidr, strict=False)
    total = network.num_addresses
    usable = max(0, total - 2) if network.prefixlen <= 30 else total
    print(f"Network: {network.network_address}")
    print(f"Netmask: {network.netmask}")
    print(f"Usable Hosts: {usable}")

if __name__ == "__main__":
    inspect_subnet("192.168.10.42/26")
`,
    testCases: [
      {
        id: 'tc-py-1',
        label: 'Test /26 subnet breakdown',
        input: '192.168.10.42/26',
        expectedOutput: 'Network: 192.168.10.0\nNetmask: 255.255.255.192\nUsable Hosts: 62'
      }
    ]
  },
  {
    id: 'ex-java-oop',
    language: 'java',
    title: 'Network Interface Port Checker',
    difficulty: 'Beginner',
    description: 'Model a router or switch interface using object-oriented Java classes and status formatting.',
    starterCode: `public class Main {
    static class NetworkPort {
        private final String name;
        private final boolean adminUp;

        NetworkPort(String name, boolean adminUp) {
            this.name = name;
            this.adminUp = adminUp;
        }

        public String summary() {
            return name + " -> " + (adminUp ? "UP" : "ADMIN DOWN");
        }
    }

    public static void main(String[] args) {
        NetworkPort g0 = new NetworkPort("GigabitEthernet0/0", true);
        System.out.println(g0.summary());
    }
}
`,
    testCases: [
      {
        id: 'tc-java-1',
        label: 'Interface UP output',
        input: 'GigabitEthernet0/0, true',
        expectedOutput: 'GigabitEthernet0/0 -> UP'
      }
    ]
  },
  {
    id: 'ex-c-checksum',
    language: 'c',
    title: 'Byte Bitmask & Subnet Bit Counter',
    difficulty: 'Intermediate',
    description: 'Inspect octet bits with bitwise operations in C to count active network prefix bits.',
    starterCode: `#include <stdio.h>

int count_bits(unsigned int value) {
    int count = 0;
    while (value > 0) {
        count += (value & 1U);
        value >>= 1U;
    }
    return count;
}

int main(void) {
    unsigned int mask_octet = 192U;
    printf("Active bits in %u: %d\\n", mask_octet, count_bits(mask_octet));
    return 0;
}
`,
    testCases: [
      {
        id: 'tc-c-1',
        label: 'Count bits in 192',
        input: '192',
        expectedOutput: 'Active bits in 192: 2'
      }
    ]
  },
  {
    id: 'ex-cpp-ports',
    language: 'cpp',
    title: 'Well-Known Service Port Lookup',
    difficulty: 'Beginner',
    description: 'Use std::map and structured bindings in C++20 to classify common TCP/UDP service ports.',
    starterCode: `#include <iostream>
#include <map>
#include <string>

int main() {
    std::map<int, std::string> services = {
        {22, "SSH"},
        {53, "DNS"},
        {80, "HTTP"},
        {443, "HTTPS"}
    };

    for (const auto& [port, name] : services) {
        std::cout << "Port " << port << " -> " << name << "\\n";
    }
    return 0;
}
`,
    testCases: [
      {
        id: 'tc-cpp-1',
        label: 'Print 4 service mappings',
        input: 'default map',
        expectedOutput: 'Port 22 -> SSH\nPort 53 -> DNS\nPort 80 -> HTTP\nPort 443 -> HTTPS'
      }
    ]
  },
  {
    id: 'ex-js-sanitizer',
    language: 'javascript',
    title: 'Security Log Parser & Rate Counter',
    difficulty: 'Beginner',
    description: 'Filter failed authentication log entries and count repeated source IPs safely in JavaScript.',
    starterCode: `const authEvents = [
  { ip: '198.51.100.14', ok: false },
  { ip: '198.51.100.14', ok: false },
  { ip: '192.0.2.8', ok: true },
  { ip: '198.51.100.14', ok: false }
];

const failuresByIp = authEvents
  .filter((e) => !e.ok)
  .reduce((acc, e) => {
    acc[e.ip] = (acc[e.ip] || 0) + 1;
    return acc;
  }, {});

console.log(JSON.stringify(failuresByIp));
`,
    testCases: [
      {
        id: 'tc-js-1',
        label: 'Aggregate failed login IPs',
        input: '4 auth events',
        expectedOutput: '{"198.51.100.14":3}'
      }
    ]
  },
  {
    id: 'ex-php-validation',
    language: 'php',
    title: 'Input Allowlist & Output Encoding',
    difficulty: 'Beginner',
    description: 'Validate structured form fields using PHP filter_var and neutralize HTML output safely.',
    starterCode: `<?php
$rawHost = "academy.elohim.local";
$safeOutput = htmlspecialchars($rawHost, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
$isValidDomain = filter_var($rawHost, FILTER_VALIDATE_DOMAIN, FILTER_FLAG_HOSTNAME) !== false;

echo "Host: " . $safeOutput . " | Valid: " . ($isValidDomain ? "true" : "false") . PHP_EOL;
`,
    testCases: [
      {
        id: 'tc-php-1',
        label: 'Validate hostname',
        input: 'academy.elohim.local',
        expectedOutput: 'Host: academy.elohim.local | Valid: true'
      }
    ]
  }
];

export function getCustomPlaygroundExercises(): PlaygroundExercise[] {
  try {
    const raw = localStorage.getItem(CUSTOM_EXERCISES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function getAllPlaygroundExercises(): PlaygroundExercise[] {
  const custom = getCustomPlaygroundExercises();
  const customIds = new Set(custom.map((item) => item.id));
  return [...custom, ...defaultPlaygroundExercises.filter((item) => !customIds.has(item.id))];
}

export function saveCustomPlaygroundExercise(item: PlaygroundExercise): PlaygroundExercise[] {
  const current = getCustomPlaygroundExercises().filter((ex) => ex.id !== item.id);
  const next = [{ ...item, isCustom: true }, ...current];
  try {
    localStorage.setItem(CUSTOM_EXERCISES_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota errors
  }
  return next;
}

export function deleteCustomPlaygroundExercise(id: string): PlaygroundExercise[] {
  const next = getCustomPlaygroundExercises().filter((ex) => ex.id !== id);
  try {
    localStorage.setItem(CUSTOM_EXERCISES_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota errors
  }
  return next;
}

export function getSandboxBackendConfig(): SandboxBackendConfig {
  const envUrl = import.meta.env.VITE_SANDBOX_API_URL || '';
  try {
    const raw = localStorage.getItem(SANDBOX_CONFIG_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        providerName: parsed.providerName || 'Configured Execution Sandbox',
        endpointUrl: parsed.endpointUrl || envUrl,
        timeoutMs: Number(parsed.timeoutMs) || 8000
      };
    }
  } catch {
    // Ignore storage errors
  }
  return {
    providerName: envUrl ? 'Environment Sandbox API' : 'Unconfigured',
    endpointUrl: envUrl,
    timeoutMs: 8000
  };
}

export function saveSandboxBackendConfig(config: SandboxBackendConfig): void {
  try {
    localStorage.setItem(SANDBOX_CONFIG_KEY, JSON.stringify(config));
  } catch {
    // Ignore storage errors
  }
}
