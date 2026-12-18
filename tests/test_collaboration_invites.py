import unittest
from unittest.mock import patch

import app as app_module


class FakeConnection:
    def __init__(self, collaborator):
        self.collaborator = collaborator
        self.executed = []
        self.committed = False

    def execute(self, query, params=()):
        self.executed.append((query, params))
        if "FROM public.users" in query:
            return self
        return self

    def fetchone(self):
        return self.collaborator

    def commit(self):
        self.committed = True

    def rollback(self):
        pass

    def close(self):
        pass


class CollaborationInviteTests(unittest.TestCase):
    def setUp(self):
        app_module.app.config.update(TESTING=True)
        self.client = app_module.app.test_client()
        self.owner = {"id": 10, "name": "Owner", "email": "owner@example.com"}

    def test_invites_the_requested_account(self):
        target = {"id": 11, "name": "Collaborator", "email": "person@example.com"}
        conn = FakeConnection(target)
        with (
            patch.object(app_module, "get_current_user", return_value=self.owner),
            patch.object(app_module, "get_db_connection", return_value=conn),
            patch.object(app_module, "is_document_owner", return_value=True),
        ):
            response = self.client.post(
                "/documents/42/collaborators",
                json={"email": "person@example.com", "permission": "edit"},
            )

        self.assertEqual(response.status_code, 201)
        self.assertEqual(response.get_json()["collaborator"]["user_id"], 11)
        self.assertTrue(conn.committed)
        self.assertIn((42, 11, "edit", 10), [params for _, params in conn.executed])

    def test_rejects_sharing_with_the_signed_in_account(self):
        conn = FakeConnection(self.owner)
        with (
            patch.object(app_module, "get_current_user", return_value=self.owner),
            patch.object(app_module, "get_db_connection", return_value=conn),
            patch.object(app_module, "is_document_owner", return_value=True),
        ):
            response = self.client.post(
                "/documents/42/collaborators",
                json={"email": "owner@example.com", "permission": "edit"},
            )

        self.assertEqual(response.status_code, 400)
        self.assertIn("signed in with", response.get_json()["message"])
        self.assertFalse(conn.committed)


if __name__ == "__main__":
    unittest.main()
