import os
import sys

_PACKAGES_DIR = os.path.abspath(
    os.path.join(os.path.dirname(__file__), "..", "..", "packages")
)
if os.path.isdir(_PACKAGES_DIR) and _PACKAGES_DIR not in sys.path:
    sys.path.insert(0, _PACKAGES_DIR)
