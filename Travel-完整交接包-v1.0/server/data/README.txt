This folder is created for server data at runtime.

  journals/<collection>.json   one revisioned JSON snapshot per group
  files.json                  metadata index for uploaded files
  uploads/                    uploaded files (served at /uploads/<storedName>)

Do not commit real user data to a public repository. Back up this folder.
Run the server with a different DATA_DIR to keep test/demo data separate.
