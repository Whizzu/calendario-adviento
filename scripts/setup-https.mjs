import { randomBytes } from "node:crypto";
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import forge from "node-forge";

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const certDir = join(root, "certs");
const force = process.argv.includes("--force");

const files = {
  caPem: join(certDir, "local-ca.pem"),
  caDer: join(certDir, "local-ca.cer"),
  key: join(certDir, "localhost-key.pem"),
  cert: join(certDir, "localhost.pem"),
};

if (!force && Object.values(files).every((file) => existsSync(file))) {
  console.log("Los certificados ya existen en certs/. Usa --force para regenerarlos.");
  process.exit(0);
}

const pki = forge.pki;
const sha256 = () => forge.md.sha256.create();

const serial = () => "01" + randomBytes(15).toString("hex");
const days = (count) => new Date(Date.now() + count * 24 * 60 * 60 * 1000);

function createCa() {
  const keys = pki.rsa.generateKeyPair(2048);
  const cert = pki.createCertificate();

  cert.publicKey = keys.publicKey;
  cert.serialNumber = serial();
  cert.validity.notBefore = new Date(Date.now() - 24 * 60 * 60 * 1000);
  cert.validity.notAfter = days(3650);

  const attrs = [
    { name: "commonName", value: "Calendario de Adviento - CA local" },
    { name: "organizationName", value: "Calendario de Adviento" },
    { name: "organizationalUnitName", value: "Desarrollo local" },
    { name: "countryName", value: "ES" },
  ];

  cert.setSubject(attrs);
  cert.setIssuer(attrs);
  cert.setExtensions([
    { name: "basicConstraints", cA: true, critical: true, pathLenConstraint: 0 },
    { name: "keyUsage", keyCertSign: true, cRLSign: true, critical: true },
    { name: "subjectKeyIdentifier" },
  ]);
  cert.sign(keys.privateKey, sha256());

  return { cert, keys };
}

function createServerCert(ca) {
  const keys = pki.rsa.generateKeyPair(2048);
  const cert = pki.createCertificate();

  cert.publicKey = keys.publicKey;
  cert.serialNumber = serial();
  cert.validity.notBefore = new Date(Date.now() - 24 * 60 * 60 * 1000);
  cert.validity.notAfter = days(397);

  cert.setSubject([
    { name: "commonName", value: "localhost" },
    { name: "organizationName", value: "Calendario de Adviento" },
    { name: "organizationalUnitName", value: "Desarrollo local" },
    { name: "countryName", value: "ES" },
  ]);
  cert.setIssuer(ca.cert.subject.attributes);
  cert.setExtensions([
    { name: "basicConstraints", cA: false, critical: true },
    {
      name: "keyUsage",
      digitalSignature: true,
      keyEncipherment: true,
      critical: true,
    },
    { name: "extKeyUsage", serverAuth: true },
    {
      name: "subjectAltName",
      altNames: [
        { type: 2, value: "localhost" },
        { type: 7, ip: "127.0.0.1" },
        { type: 7, ip: "::1" },
      ],
    },
    { name: "subjectKeyIdentifier" },
  ]);
  cert.sign(ca.keys.privateKey, sha256());

  return { cert, keys };
}

mkdirSync(certDir, { recursive: true });

const ca = createCa();
const server = createServerCert(ca);

const caPem = pki.certificateToPem(ca.cert);
const caDer = Buffer.from(
  forge.asn1.toDer(pki.certificateToAsn1(ca.cert)).getBytes(),
  "binary",
);

writeFileSync(files.caPem, caPem, "utf8");
writeFileSync(files.caDer, caDer);
writeFileSync(files.key, pki.privateKeyToPem(server.keys.privateKey), "utf8");
writeFileSync(
  files.cert,
  pki.certificateToPem(server.cert) + caPem,
  "utf8",
);

console.log("Certificados creados:");
for (const file of Object.values(files)) {
  console.log(" -", file.replace(root + "\\", ""));
}
console.log("");
console.log("Para confiar en la CA solo para tu usuario de Windows:");
console.log(
  '  Import-Certificate -FilePath ".\\certs\\local-ca.cer" -CertStoreLocation "Cert:\\CurrentUser\\Root"',
);
console.log("");
console.log("Para dejar de confiar en ella:");
console.log(
  '  Get-ChildItem "Cert:\\CurrentUser\\Root" | Where-Object { $_.Subject -like "*Calendario de Adviento*" } | Remove-Item',
);

