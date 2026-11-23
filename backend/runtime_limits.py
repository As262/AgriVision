"""Serialize large transient allocations within the single 512 MiB API worker."""
from threading import RLock

# A shared gate also covers cold model loads and password hashing. Separate
# per-feature locks allowed these allocations to overlap on the free instance.
memory_gate = RLock()
