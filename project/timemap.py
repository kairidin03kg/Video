"""Maps between the native 10-s scene grid and the cut points of the
reference soundtrack (original video's music), so cuts land on its beats."""
OLD = [0.0, 10.0, 20.0, 30.0, 40.0, 49.5]
NEW = [0.0, 10.13, 20.7, 30.25, 38.9, 49.1]


def _map(t, a, b):
    for i in range(len(a) - 1):
        if t < a[i + 1] or i == len(a) - 2:
            return b[i] + (t - a[i]) * (b[i + 1] - b[i]) / (a[i + 1] - a[i])


def new_to_old(t):
    return _map(t, NEW, OLD)


def old_to_new(t):
    return _map(t, OLD, NEW)
